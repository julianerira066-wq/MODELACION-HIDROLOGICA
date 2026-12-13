# Verificación para GitHub Pages

Fecha: 13 de diciembre de 2026.

## Alcance verificado

| Control | Resultado |
|---|---|
| `index.html` en la raíz publicable | Aprobado. |
| CSS y JavaScript locales | Aprobado: `style.css` y `app.js` están en la raíz y se referencian de forma relativa. |
| Estructura científica | Aprobada: 17 diapositivas principales y 11 anexos conservados. |
| Autoría visible | Aprobada: únicamente Jaime Julian Erira. |
| Rutas absolutas de Windows o servidores locales | No encontradas en el HTML, CSS o JavaScript de publicación. |
| Recursos científicos | Incluidos localmente: mapas, 24 referencias de figuras, CSV y fuentes. |
| CSV usados por JavaScript | Aprobados por HTTP: `metricas_modelos.csv`, `bandas_m4.csv` y `seguimiento_manual_hbv.csv`. |
| Servidor local | Aprobado: `index.html`, CSS y JavaScript respondieron HTTP 200. |
| Subruta simulada | Aprobada: la copia se sirvió como `/repositorio-prueba/` sin cambiar rutas. |
| Navegación y anexos | La implementación es local y usa identificadores/hash relativos; no depende de dominio, ruta absoluta ni API externa. |

## Recursos visuales

Las 24 referencias visuales del HTML se comprobaron contra los archivos de
`assets/`: existen y son PNG legibles por Pillow, con dimensiones positivas.
Todos los PNG de esta copia fueron recodificados sin cambiar dimensiones ni
contenido de píxeles, exclusivamente para mejorar compatibilidad de navegador.

En Chrome headless, las comprobaciones de `naturalWidth` fueron intermitentes:
en ejecuciones distintas, recursos diferentes devolvieron temporalmente ancho
cero, mientras que los mismos archivos eran válidos en la comprobación estática
y otros recursos cargaban correctamente. El comportamiento coincide con la
inestabilidad previamente registrada del proceso gráfico local, no con rutas
rotas. Por transparencia, esta fase no declara una inspección visual manual
completa adicional; se recomienda abrir la URL publicada una vez en un
navegador convencional y revisar la portada, la diapositiva 15 y los anexos.

## Prueba bajo GitHub Pages

La presentación no utiliza rutas que comiencen por `/`; por tanto conserva el
prefijo del repositorio, por ejemplo:

`https://<USUARIO>.github.io/<REPOSITORIO>/`

No se publicó ningún repositorio ni se realizó `push` durante esta fase.

## Limitaciones

- GitHub Pages no se puede comprobar hasta que el autor publique el repositorio.
- La inspección visual final de navegador debe repetirse tras el despliegue por
  la inestabilidad local de Chrome headless descrita arriba.
- Los resultados científicos no se modificaron ni recalcularon.
