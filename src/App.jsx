/* eslint-disable react-hooks/refs */

import { useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlay,
  faPause,
  faDownload,
  faMusic,
  faFolderOpen,
  faSearch,
} from "@fortawesome/free-solid-svg-icons";

import catalogo from "./data/audios.json";
import "./BibliotecaAudios.css";

function App() {
  const [categoriaActiva, setCategoriaActiva] = useState(
    catalogo[0]?.nombre || ""
  );

  const [busqueda, setBusqueda] = useState("");
  const [audioActivo, setAudioActivo] = useState("");

  const reproductorRef = useRef(null);

  const categoriaSeleccionada = catalogo.find(
    (categoria) => categoria.nombre === categoriaActiva
  );

  const audiosFiltrados = (
    categoriaSeleccionada?.audios || []
  ).filter((audio) =>
    audio.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const obtenerRuta = (categoria, archivo) => {
    const ruta = `audios/${categoria}/${archivo}`;

    return (
      import.meta.env.BASE_URL +
      ruta
        .split("/")
        .map((parte) => encodeURIComponent(parte))
        .join("/")
    );
  };

  const reproducirAudio = (audio) => {
    const ruta = obtenerRuta(categoriaActiva, audio.archivo);
    const reproductor = reproductorRef.current;

    if (audioActivo === ruta && !reproductor.paused) {
      reproductor.pause();
      return;
    }

    if (audioActivo !== ruta) {
      reproductor.src = ruta;
      setAudioActivo(ruta);
    }

    reproductor.play().catch((error) => {
      console.error("No se pudo reproducir el audio:", error);
    });
  };

  const cambiarCategoria = (nombre) => {
    if (reproductorRef.current) {
      reproductorRef.current.pause();
      reproductorRef.current.currentTime = 0;
    }

    setAudioActivo("");
    setCategoriaActiva(nombre);
    setBusqueda("");
  };

  const descargarAudio = (audio) => {
    const ruta = obtenerRuta(categoriaActiva, audio.archivo);

    const enlace = document.createElement("a");
    enlace.href = ruta;
    enlace.download = audio.archivo;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
  };

  return (
    <section className="biblioteca-audios">

      <header className="audios-header">
        <div className="audios-icono">
          <FontAwesomeIcon icon={faMusic} />
        </div>

        <div>
          <h2>Soundboy</h2>
          <p>Escucha y descarga tus audios favoritos</p>
        </div>
      </header>

      <div className="audios-categorias">
        {catalogo.map((categoria) => (
          <button
            key={categoria.nombre}
            className={
              categoriaActiva === categoria.nombre
                ? "categoria-audio activa"
                : "categoria-audio"
            }
            onClick={() => cambiarCategoria(categoria.nombre)}
          >
            <FontAwesomeIcon icon={faFolderOpen} />

            <span>{categoria.nombre}</span>

            <small>{categoria.audios.length}</small>
          </button>
        ))}
      </div>

      <div className="audios-buscador">
        <FontAwesomeIcon icon={faSearch} />

        <input
          type="text"
          placeholder="Buscar un audio..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      <div className="audios-lista">

        <div className="audios-lista-titulo">
          <h3>{categoriaActiva || "Audios"}</h3>

          <span>{audiosFiltrados.length} audios</span>
        </div>

        {audiosFiltrados.length > 0 ? (
          audiosFiltrados.map((audio) => {
            const ruta = obtenerRuta(
              categoriaActiva,
              audio.archivo
            );

            const estaActivo = audioActivo === ruta;

            return (
              <article
                className={`audio-item ${
                  estaActivo ? "reproduciendo" : ""
                }`}
                key={`${categoriaActiva}-${audio.archivo}`}
              >
                <div className="audio-informacion">
                  <div className="audio-miniatura">
                    <FontAwesomeIcon icon={faMusic} />
                  </div>

                  <div className="audio-detalles">
                    <strong>{audio.nombre}</strong>
                    <span>Archivo MP3</span>
                  </div>
                </div>

                <div className="audio-acciones">
                  <button
                    className="audio-btn reproducir"
                    onClick={() => reproducirAudio(audio)}
                    aria-label={
                      estaActivo ? "Pausar audio" : "Escuchar audio"
                    }
                    title="Vista previa"
                  >
                    <FontAwesomeIcon
                      icon={
                        estaActivo &&
                        !reproductorRef.current?.paused
                          ? faPause
                          : faPlay
                      }
                    />
                  </button>

                  <button
                    className="audio-btn descargar"
                    onClick={() => descargarAudio(audio)}
                    aria-label="Descargar audio"
                    title="Descargar MP3"
                  >
                    <FontAwesomeIcon icon={faDownload} />
                  </button>
                </div>
              </article>
            );
          })
        ) : (
          <div className="audios-vacio">
            <FontAwesomeIcon icon={faMusic} />
            <p>No se encontraron audios.</p>
          </div>
        )}
      </div>

      <audio
        ref={reproductorRef}
        preload="none"
        onEnded={() => setAudioActivo("")}
      />

    </section>
  );
}

export default App;
