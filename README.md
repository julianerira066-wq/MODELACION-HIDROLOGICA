# Presentación científica — Tarea 3 de Hidrología

Presentación HTML autónoma de la modelación hidrológica de la cuenca Ponte do Itabapoana (CAMELS-BR 57830000).

Autor: **Jaime Julian Erira**.

## Uso local

Desde esta carpeta ejecute:

```powershell
python -m http.server 8000
```

Abra `http://localhost:8000/` en el navegador. La presentación dispone de 17 diapositivas principales y 11 anexos científicos. Use las flechas, Inicio/Fin, el índice y la vista de pantalla completa.

## Publicación en GitHub Pages

1. Cree un repositorio vacío en GitHub.
2. Suba **el contenido de esta carpeta**, no la carpeta contenedora, de modo que `index.html` quede en la raíz del repositorio o de la carpeta de publicación elegida.
3. En el repositorio abra **Settings → Pages**.
4. Seleccione **Deploy from a branch**, la rama deseada y la carpeta `/ (root)`.
5. Guarde y espere a que GitHub genere la URL.
6. Abra `https://<USUARIO>.github.io/<REPOSITORIO>/`.

Las rutas de estilos, scripts, imágenes, CSV y enlaces internos son relativas; por ello también funcionan al publicarse dentro de la subruta de un repositorio.

## Alcance y trazabilidad

Esta versión publica los resultados científicos ya verificados. No contiene credenciales, rutas absolutas de Windows, servidores locales requeridos ni dependencias externas críticas. Consulte `VERIFICACION_GITHUB_PAGES.md` para las pruebas técnicas y sus limitaciones.
