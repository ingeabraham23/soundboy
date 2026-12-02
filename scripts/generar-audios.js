
import fs from "node:fs";
import path from "node:path";

const carpetaAudios = path.resolve("public/audios");
const archivoSalida = path.resolve("src/data/audios.json");

function generarCatalogo() {
  if (!fs.existsSync(carpetaAudios)) {
    fs.mkdirSync(carpetaAudios, { recursive: true });
  }

  const categorias = fs
    .readdirSync(carpetaAudios, { withFileTypes: true })
    .filter((item) => item.isDirectory())
    .map((carpeta) => {
      const rutaCategoria = path.join(
        carpetaAudios,
        carpeta.name
      );

      const archivos = fs
        .readdirSync(rutaCategoria, { withFileTypes: true })
        .filter(
          (archivo) =>
            archivo.isFile() &&
            path.extname(archivo.name).toLowerCase() === ".mp3"
        )
        .map((archivo) => ({
          nombre: path.basename(archivo.name, ".mp3"),
          archivo: archivo.name,
        }));

      return {
        nombre: carpeta.name,
        audios: archivos,
      };
    })
    .filter((categoria) => categoria.audios.length > 0);

  fs.mkdirSync(path.dirname(archivoSalida), {
    recursive: true,
  });

  fs.writeFileSync(
    archivoSalida,
    JSON.stringify(categorias, null, 2),
    "utf-8"
  );

  console.log("Catálogo de audios actualizado.");
}

generarCatalogo();
