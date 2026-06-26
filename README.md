# LogiCarga

LogiCarga es una aplicacion web desarrollada para la gestion de operaciones de transporte de carga. Permite administrar choferes, remitos, gastos y pagos desde un panel centralizado, con soporte para modo claro y oscuro, y un asistente con inteligencia artificial integrado.

---

## Descripcion general

La aplicacion esta pensada para empresas o personas que necesitan llevar un registro ordenado de sus fletes. Desde un panel de administracion se puede ver un resumen de la operacion, agregar y editar informacion de los choferes, registrar remitos con su estado, cargar gastos asociados a cada viaje y gestionar los pagos realizados a los conductores.

---

## Tecnologias utilizadas

- **React 18** con TypeScript
- **Vite** como herramienta de construccion
- **React Router DOM v6** para el enrutamiento
- **Tailwind CSS** para los estilos
- **shadcn/ui** y **Radix UI** para los componentes de interfaz
- **React Hook Form** con **Zod** para los formularios y validaciones
- **TanStack Query** para el manejo del estado asincrono
- **Recharts** para los graficos
- **next-themes** para el soporte de tema claro/oscuro
- **Vitest** para las pruebas

---

## Estructura del proyecto

```
src/
├── assets/           # Imagenes y logotipos
├── components/       # Componentes reutilizables (header, shell de admin, ui/)
├── hooks/            # Hooks personalizados
├── lib/
│   ├── store.tsx     # Estado global con Context API
│   └── utils.ts      # Funciones utilitarias
├── pages/
│   ├── Index.tsx     # Pagina de inicio (landing)
│   ├── Login.tsx     # Inicio de sesion
│   ├── Register.tsx  # Registro de usuario
│   ├── VerifyEmail.tsx
│   ├── Dashboard.tsx
│   └── admin/
│       ├── Panel.tsx     # Resumen general
│       ├── Drivers.tsx   # Gestion de choferes
│       ├── Remitos.tsx   # Gestion de remitos
│       ├── Gastos.tsx    # Registro de gastos
│       ├── Pagos.tsx     # Pagos a choferes
│       └── Asistente.tsx # Asistente con IA
```

---

## Funcionalidades principales

### Panel de administracion
Muestra un resumen con la cantidad de choferes, remitos activos, el total facturado y los gastos registrados. Desde ahi se puede navegar a cada seccion.

### Gestion de choferes
Permite registrar los datos de cada conductor: nombre, contacto, edad, antiguedad, tipo de camion, patente y fechas de vencimiento de la ITV, el carnet y el sicofisico. El sistema avisa cuando algun documento esta proximo a vencer.

### Remitos
Se pueden crear, editar y eliminar remitos. Cada remito incluye el chofer asignado, el origen y destino del viaje, la mercaderia, el monto facturado y el estado del envio (Asignado, En transito, Entregado).

### Gastos
Registro de gastos por remito. Las categorias disponibles son Combustible, Viaticos, Mantenimiento, Peajes y Otros. Se puede adjuntar una descripcion y el monto correspondiente.

### Pagos
Seccion para registrar los pagos realizados a los choferes. Admite dos metodos de pago: efectivo y cheque. En el caso del cheque se puede indicar la referencia bancaria y la fecha en que el dinero estara disponible.

### Asistente con inteligencia artificial
El panel cuenta con un asistente de texto que responde preguntas sobre el estado del sistema. Por ejemplo, se le puede preguntar cuantos choferes hay, que remitos estan en transito, o si hay documentacion proxima a vencer. Las respuestas se generan en base a los datos cargados en el sistema.

---

## Estado del proyecto

Por el momento la aplicacion no tiene conexion a una base de datos. Toda la informacion se maneja en memoria usando Context API con datos de ejemplo precargados. Esto significa que al recargar la pagina los cambios se pierden. El objetivo es que en una version futura se integre con un backend real.

El sistema de autenticacion (login, registro y verificacion de email) esta construido en la interfaz pero aun no tiene logica de backend conectada.

---

## Instalacion y uso

### Requisitos previos

- Node.js 18 o superior
- npm o bun

### Pasos

1. Clonar el repositorio:

```bash
git clone <url-del-repositorio>
cd LogiCarga
```

2. Instalar las dependencias:

```bash
npm install
```

3. Iniciar el servidor de desarrollo:

```bash
npm run dev
```

4. Abrir el navegador en `http://localhost:5173`

### Scripts disponibles

| Comando            | Descripcion                              |
|--------------------|------------------------------------------|
| `npm run dev`      | Inicia el servidor de desarrollo         |
| `npm run build`    | Genera la version de produccion          |
| `npm run preview`  | Previsualiza el build de produccion      |
| `npm run lint`     | Ejecuta el linter                        |
| `npm run test`     | Corre las pruebas con Vitest             |
| `npm run test:watch` | Ejecuta las pruebas en modo watch      |

---

## Rutas de la aplicacion

| Ruta               | Descripcion                        |
|--------------------|------------------------------------|
| `/`                | Pagina de inicio                   |
| `/login`           | Inicio de sesion                   |
| `/register`        | Registro de usuario                |
| `/verify-email`    | Verificacion de correo electronico |
| `/dashboard`       | Panel del usuario                  |
| `/admin`           | Panel de administracion            |
| `/admin/drivers`   | Gestion de choferes                |
| `/admin/remitos`   | Gestion de remitos                 |
| `/admin/gastos`    | Registro de gastos                 |
| `/admin/pagos`     | Pagos a choferes                   |
| `/admin/ia`        | Asistente con inteligencia artificial |

---

## Notas del desarrollo

Este proyecto fue desarrollado como parte de un trabajo practico. Se utilizo Lovable como entorno de desarrollo asistido por inteligencia artificial. El enfoque principal estuvo en construir una interfaz funcional y ordenada que cubra las necesidades basicas de gestion logistica, dejando la integracion con base de datos y autenticacion real para una etapa posterior.
