import type { Category } from "../../lib/domain/categories";
import type { Status } from "../../lib/domain/status-labels";

// Incidencias de ejemplo escritas a mano (HU-91). No describen hechos reales.
export type DemoIncident = {
  category: Category;
  /** Posición del edificio en el catálogo: así sirve con cualquier CSV. */
  building: number;
  spaceType: string;
  status: Status;
  daysAgo: number;
  assignAfterHours: number;
  resolveAfterHours: number;
  description: string;
  hasRisk?: boolean;
  /** image_id de data/photos-utp.csv: foto real y lugar sintético en vez del texto genérico. */
  photoId?: string;
  /** Foto de smoke/ para un caso escrito a mano: cambia la imagen, no el lugar ni las cifras. */
  photoFile?: string;
};

const item = (
  category: Category,
  building: number,
  spaceType: string,
  status: Status,
  daysAgo: number,
  assignAfterHours: number,
  resolveAfterHours: number,
  description: string,
  hasRisk = false,
): DemoIncident => ({
  category, building, spaceType, status, daysAgo, assignAfterHours, resolveAfterHours, description, hasRisk,
});

const withPhoto = (photoFile: string, incident: DemoIncident): DemoIncident => ({ ...incident, photoFile });

export const DEMO_INCIDENTS: DemoIncident[] = [
  item("C5", 0, "baño", "resolved", 27, 5, 40, "El lavamanos no deja de gotear."),
  item("C5", 0, "baño", "resolved", 19, 8, 90, "Inodoro con la descarga atascada."),
  withPhoto("extra-techo-bano.jpg", item("C5", 0, "baño", "reopened", 9, 6, 50, "Placas del cielo raso rotas en el baño, junto a la luminaria.")),
  item("C2", 4, "pasillo", "resolved", 26, 4, 20, "Bolsas de basura acumuladas junto al contenedor."),
  item("C2", 4, "pasillo", "resolved", 12, 10, 60, "Contenedor desbordado a la hora del almuerzo."),
  withPhoto("extra-placa-hueco.jpg", item("C3", 1, "aula", "resolved", 25, 30, 200, "Placa del cielo raso con un hueco y manchas de agua.")),
  withPhoto("extra-moho.jpg", item("C3", 1, "aula", "assigned", 6, 20, 0, "Moho extendido en el cielo raso y una placa faltante.")),
  item("C1", 2, "pasillo", "resolved", 24, 3, 18, "Tubería con fuga bajo el pasillo."),
  item("C1", 0, "baño", "resolved", 22, 12, 70, "Llave de paso goteando."),
  item("C1", 3, "laboratorio", "resolved", 20, 2, 30, "Agua en el piso junto al fregadero.", true),
  withPhoto("extra-desague.jpg", item("C4", 3, "área_verde", "resolved", 23, 40, 150, "Losa del desagüe socavada y quebrada, con basura en el agua.")),
  item("C4", 5, "área_verde", "resolved", 17, 60, 400, "Césped seco por falta de riego."),
  item("C4", 2, "área_verde", "cancelled", 16, 24, 0, "Hojas en el jardín."),
  item("C2", 1, "aula", "resolved", 21, 6, 28, "Papeleras llenas en el aula."),
  item("C2", 2, "oficina", "resolved", 15, 18, 80, "Cajas y cartón sin clasificar."),
  item("C2", 4, "otro", "resolved", 8, 5, 26, "Restos de comida fuera del depósito."),
  withPhoto("extra-pupitres.jpg", item("C6", 3, "oficina", "resolved", 18, 48, 120, "Pupitres apilados con cinta de precaución.")),
  item("C7", 5, "pasillo", "cancelled", 14, 30, 0, "Puerta que hace ruido."),
  item("C5", 1, "baño", "resolved", 13, 4, 22, "Sin agua en los lavamanos."),
  item("C5", 3, "baño", "resolved", 7, 9, 100, "Dispensador roto y piso mojado."),
  item("C3", 0, "oficina", "resolved", 11, 14, 130, "Filtración en la pared de la oficina."),
  item("C3", 3, "laboratorio", "resolved", 10, 22, 190, "Olor a humedad y pintura levantada."),
  item("C1", 4, "baño", "resolved", 6, 3, 20, "Fuga constante en el urinario."),
  item("C2", 0, "pasillo", "resolved", 5, 7, 40, "Botellas acumuladas en el pasillo."),
  item("C4", 0, "área_verde", "resolved", 5, 12, 66, "Maleza que invade la acera."),
  withPhoto("extra-alero.jpg", item("C7", 1, "pasillo", "resolved", 4, 8, 36, "Hueco en el alero del techo, con el refuerzo a la vista.")),
  item("C1", 1, "baño", "in_progress", 2, 5, 0, "El agua se sale por la base del lavamanos.", true),
  withPhoto("utp-16.jpg", item("C2", 3, "aula", "validated", 3, 0, 0, "Bolsas negras de residuos acumuladas junto a un contenedor.")),
  withPhoto("extra-puente.jpg", item("C4", 4, "área_verde", "received", 1, 0, 0, "Puente del jardín dañado, cerrado con cinta de precaución.")),
  item("C2", 4, "pasillo", "duplicate", 12, 0, 0, "Otra vez el contenedor desbordado."),
];

const real = (
  photoId: string,
  category: Category,
  status: Status,
  daysAgo: number,
  assignAfterHours: number,
  resolveAfterHours: number,
  description: string,
  hasRisk = false,
): DemoIncident => ({
  ...item(category, 0, "otro", status, daysAgo, assignAfterHours, resolveAfterHours, description, hasRisk),
  photoId,
});

// Fotos reales de prueba (smoke/): el lugar y la fecha de cada una son sintéticos.
export const REAL_PHOTO_INCIDENTS: DemoIncident[] = [
  real("UTP-01", "C3", "assigned", 6, 20, 0, "Varias manchas de humedad con moho en el cielo raso del pasillo."),
  real("UTP-02", "C3", "in_progress", 3, 10, 0, "Mancha grande con moho oscuro en el cielo raso."),
  real("UTP-03", "C7", "received", 1, 0, 0, "Vidrio de la ventana quebrado en varias partes."),
  real("UTP-04", "C7", "resolved", 14, 30, 90, "Pizarra con manchas oscuras y bordes deteriorados."),
  real("UTP-05", "C3", "validated", 2, 0, 0, "Manchas grises en una placa del cielo raso."),
  real("UTP-06", "C7", "resolved", 18, 24, 70, "Puerta de madera con la pintura levantada."),
  real("UTP-07", "C7", "received", 1, 0, 0, "Placa del cielo raso rota, con un hueco y manchas de agua.", true),
  real("UTP-08", "C3", "assigned", 4, 12, 0, "Moho oscuro dentro del ducto del aire acondicionado."),
  real("UTP-09", "C7", "in_progress", 5, 8, 0, "Placa del cielo raso desprendida junto a la luz de emergencia."),
  real("UTP-10", "C7", "validated", 3, 0, 0, "Grieta vertical en la pared junto a la manguera."),
  real("UTP-11", "C7", "reopened", 9, 6, 50, "Grieta en el cielo raso."),
  real("UTP-12", "C7", "resolved", 12, 8, 60, "Grieta con desprendimiento en el cielo raso, cerca de una luminaria."),
  real("UTP-13", "C7", "assigned", 2, 5, 0, "Grieta profunda en la esquina de la pared."),
  real("UTP-14", "C7", "cancelled", 6, 30, 0, "Marco de la pizarra con óxido."),
];
