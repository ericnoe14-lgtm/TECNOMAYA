# 📱 TecnoMaya — Sistema de Control de Ventas y Reparaciones

Sistema profesional para el control de ventas de teléfonos, accesorios y reparaciones de dispositivos.  
Persistencia **sin límites** mediante **IndexedDB** integrada en el navegador.

---

## 🗄 Base de datos: IndexedDB

| Característica | Detalle |
|---|---|
| **Motor** | IndexedDB (nativo del navegador) |
| **Límite de almacenamiento** | Sin límite práctico (varía por dispositivo, generalmente GB) |
| **Persistencia** | Los datos sobreviven al cerrar el navegador / reiniciar el equipo |
| **Stores** | `sales` (ventas y reparaciones) + `inventory` (inventario) |
| **Índices** | `date`, `tipo` en el store de ventas |
| **Seed automático** | Si la BD está vacía, carga datos de demo al primer inicio |

---

## 🚀 Características del sistema

| Módulo | Descripción |
|---|---|
| 📊 **Dashboard** | KPIs semanales, tendencia vs semana anterior, gráfico de 7 días, top productos y reparaciones |
| 💳 **Operaciones** | Registro de ventas/reparaciones con cálculo de ganancia en tiempo real, filtros y buscador |
| 📦 **Inventario** | Control de stock con botones +/−, alerta stock bajo, márgenes y valor total |
| 📆 **Reportes** | Análisis histórico semanal, gráficos comparativos, desglose por categoría |

### Extras
- Moneda en **Lempiras hondureños (L)**, formato `es-HN`
- Indicador ▲▼ de tendencia vs semana anterior en todos los KPIs
- Badge rojo de alerta en el menú de Inventario cuando hay stock ≤ 2
- Indicador en el header: `● BD activa · N ops · N productos`
- Pantalla de error con mensaje descriptivo si IndexedDB no está disponible

---

## 🛠 Instalación

### Requisitos
- Node.js 16+  
- npm 7+

```bash
# 1. Clonar o descomprimir el proyecto
cd tecnomaya

# 2. Instalar dependencias
npm install

# 3. Iniciar en desarrollo
npm start
# → Abre http://localhost:3000
```

### Build para producción

```bash
npm run build
# Archivos listos en /build — súbelos a tu hosting
```

---

## 📁 Estructura

```
tecnomaya/
├── public/
│   └── index.html
├── src/
│   ├── App.jsx        ← Todo el sistema (UI + lógica + IndexedDB)
│   └── index.js       ← Punto de entrada React
├── package.json
├── .gitignore
└── README.md
```

---

## 🚀 Subir a GitHub

```bash
git init
git add .
git commit -m "TecnoMaya v2.0 - IndexedDB sin límites"
git remote add origin https://github.com/TU-USUARIO/tecnomaya.git
git push -u origin main
```

---

## 📌 Próximas mejoras sugeridas

- [ ] Módulo de clientes con historial de reparaciones
- [ ] Órdenes de reparación con estados: Recibido → En proceso → Listo → Entregado
- [ ] Exportar reportes a Excel / PDF
- [ ] Backup/Restaurar base de datos (export JSON)
- [ ] Modo multi-usuario con Firebase / Supabase

---

## 🖥 Tecnologías

- [React 18](https://react.dev/)
- **IndexedDB** (API nativa del navegador — sin dependencias externas)
- Google Fonts: [Orbitron](https://fonts.google.com/specimen/Orbitron) + [Rajdhani](https://fonts.google.com/specimen/Rajdhani)

---

**TecnoMaya** — Hecho con 💙 para el control total de tu negocio.
