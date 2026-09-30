import SopaDeLetras from '../genericos/SopaDeLetras';

const DATOS_SOPA_6TO = {
  titulo: 'Sopa de letras: relaciones igualitarias',
  descripcion: 'Encuentra palabras clave relacionadas con derechos, respeto e igualdad.',
  gradoEtiqueta: '6to grado',
  palabras: ['EQUIDAD', 'IGUALDAD', 'RESPETO', 'DERECHOS', 'PAZ'],
  tamanoGrid: 10,
};

export default function SopaLetras6to(props) {
  return <SopaDeLetras {...props} datos={DATOS_SOPA_6TO} />;
}

SopaLetras6to.titulo = DATOS_SOPA_6TO.titulo;
SopaLetras6to.descripcion = DATOS_SOPA_6TO.descripcion;
SopaLetras6to.pantallaCompleta = true;
