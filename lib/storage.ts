import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { UserError } from "./errors";

const URL_SECONDS = 5 * 60;

let client: S3Client | undefined;

export const storageConfigured = () =>
  Boolean(process.env.AWS_ENDPOINT_URL && process.env.AWS_S3_BUCKET_NAME);

function bucket() {
  if (!storageConfigured()) throw new UserError("El almacenamiento de fotos no está configurado.");
  client ??= new S3Client({
    endpoint: process.env.AWS_ENDPOINT_URL,
    region: process.env.AWS_DEFAULT_REGION || "auto",
    forcePathStyle: process.env.AWS_S3_FORCE_PATH_STYLE === "true",
    // Sin esto el SDK firma un checksum del cuerpo vacío y el PUT del navegador falla.
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  return { client, Bucket: process.env.AWS_S3_BUCKET_NAME! };
}

export function getUploadUrl(key: string, contentType: string) {
  const { client, Bucket } = bucket();
  const command = new PutObjectCommand({ Bucket, Key: key, ContentType: contentType });
  return getSignedUrl(client, command, { expiresIn: URL_SECONDS });
}

export function getViewUrl(key: string) {
  const { client, Bucket } = bucket();
  return getSignedUrl(client, new GetObjectCommand({ Bucket, Key: key }), { expiresIn: URL_SECONDS });
}

/** URL firmada o null: una foto que falta no debe tumbar la pantalla. */
export async function viewUrlOrNull(key: string | null | undefined) {
  return key && storageConfigured() ? getViewUrl(key) : null;
}

/** Tamaño en bytes, o null si el objeto no existe. */
export async function objectSize(key: string): Promise<number | null> {
  const { client, Bucket } = bucket();
  try {
    const head = await client.send(new HeadObjectCommand({ Bucket, Key: key }));
    return head.ContentLength ?? 0;
  } catch (error) {
    if ((error as { name?: string }).name === "NotFound") return null;
    throw error;
  }
}

export async function putObject(key: string, body: Uint8Array, contentType: string) {
  const { client, Bucket } = bucket();
  await client.send(new PutObjectCommand({ Bucket, Key: key, Body: body, ContentType: contentType }));
}

export async function deleteObject(key: string) {
  const { client, Bucket } = bucket();
  await client.send(new DeleteObjectCommand({ Bucket, Key: key }));
}
