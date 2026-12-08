# 💵 Caja y moto — instalación (una sola vez)

Las pantallas de la app se publican solas desde este repo. Los datos (caja,
racks, motos, alquileres) se guardan en un Google Sheet tuyo. Para conectarlo:

1. Creá un Google Sheet nuevo, por ejemplo **"RetroSnap Caja"**.
2. En el Sheet: **Extensiones → Apps Script**.
3. Borrá lo que viene escrito y pegá todo `caja/apps-script/Code.gs`.
4. Arriba de todo, en `const PIN = 'CAMBIAR';`, poné tu PIN entre las comillas.
5. Guardá y andá a **Implementar → Nueva implementación → Aplicación web**:
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario**
   - Autorizá los permisos. Si dice "app no verificada": Configuración
     avanzada → Ir a (nombre del proyecto).
6. Copiá la **URL de la aplicación web** (termina en `/exec`) y pasásela a
   Claude: la pone en `caja/config.js` y queda publicada.

Las pestañas `caja`, `racks`, `motos` y `alq` del Sheet se crean solas.

**Si algún día cambia el Code.gs:** pegá el nuevo, guardá y hacé
**Implementar → Administrar implementaciones → editar (lápiz) → Nueva versión**.
Así la URL no cambia. Cambios de pantallas NO necesitan esto.
