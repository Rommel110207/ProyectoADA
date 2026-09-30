import SopaDeLetras from '../genericos/SopaDeLetras';

const DATOS_SOPA_VALORES = {
  titulo: 'Sopa de valores',
  descripcion: 'Encuentra palabras que construyen una convivencia justa.',
  palabras: ['PAZ', 'RESPETO', 'IGUALDAD'],
  tamanoGrid: 8,
  gradoEtiqueta: '4to grado',
  unidadEtiqueta: 'Unidad 1',
};

export default function SopaValores({ grado = '4to', idMinijuego, reactivosBD, onFinalizar }) {
  return (
    <SopaDeLetras
      datos={DATOS_SOPA_VALORES}
      grado={grado}
      idMinijuego={idMinijuego}
      reactivosBD={reactivosBD}
      onFinalizar={onFinalizar}
    />
  );
}

SopaValores.titulo = DATOS_SOPA_VALORES.titulo;
SopaValores.descripcion = DATOS_SOPA_VALORES.descripcion;
SopaValores.pantallaCompleta = true;
