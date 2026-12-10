import { GetBucketCorsCommand, PutBucketCorsCommand, S3Client } from "@aws-sdk/client-s3";

// Uso: npm run bucket:cors -- https://tu-dominio.up.railway.app
// El navegador sube la foto con PUT directo al bucket: sin CORS la subida falla (HU-08, HU-12).
// Hace falta una sola vez, con las variables del bucket (por ejemplo con `railway run`).
const origin = process.argv[2];
if (!origin?.startsWith("https://")) throw new Error("Indica el origen de la app, p. ej. https://miapp.up.railway.app");

const client = new S3Client({
  endpoint: process.env.AWS_ENDPOINT_URL,
  region: process.env.AWS_DEFAULT_REGION || "auto",
  forcePathStyle: process.env.AWS_S3_FORCE_PATH_STYLE === "true",
});
const Bucket = process.env.AWS_S3_BUCKET_NAME;

await client.send(
  new PutBucketCorsCommand({
    Bucket,
    CORSConfiguration: {
      CORSRules: [
        { AllowedHeaders: ["*"], AllowedMethods: ["PUT", "GET"], AllowedOrigins: [origin], MaxAgeSeconds: 3000 },
      ],
    },
  }),
);
const { CORSRules } = await client.send(new GetBucketCorsCommand({ Bucket }));
console.log("CORS del bucket:", JSON.stringify(CORSRules));
