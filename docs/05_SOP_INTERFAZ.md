\*\*Proyecto:\*\* Dashboard Transaccional Zárate Autos  

\*\*Estado:\*\* Validado para Programación  

\*\*Contrato de Referencia:\*\* `04\_CONTRATO\_DATOS.md`



\### 1. Configuración de Estilos Globales (Theming)

El sistema debe implementar una arquitectura de tokens para permitir el cambio de modo.



| Token | Dark Mode (Default) | Light Mode | Aplicación |

| :--- | :--- | :--- | :--- |

| `--bg-primary` | `#0D1117` | `#FFFFFF` | Fondo principal |

| `--bg-secondary` | `#161B22` | `#F6F8FA` | Cards / Sidebar |

| `--text-main` | `#E6EDF3` | `#1F2328` | Cuerpo de texto |

| `--border-ui` | `#30363D` | `#D0D7DE` | Divisores y bordes |

| `--accent-success`| `#238636` | `#1A7F37` | `authorized` / `PUBLISHED` |



\### 2. Tabla de Vinculación Componente -> Función



| ID de Componente | Tipo | Acción / Trigger | Función SOP (Gema 1) |

| :--- | :--- | :--- | :--- |

| `toggle-theme-switch` | Control | `onToggle` | `UI.setTheme(mode)` -> Persistencia Local |

| `view-selector-group` | Tabs | `onClick(viewId)` | `UI.setLayout(compact\\|list\\|grid)` |

| `txt-vin-display` | ReadOnly | `onCopy` | Renderiza `vehicle.vin` (Estilo Mono) |

| `btn-status-trigger` | Dinámico | `onClick` | If `REJECTED`: `showModal(rejectionCode)` |

| `badge-mp-subscription`| Badge | `Auto-update` | Map `status`: `authorized`🟢, `paused`🟡 |

| `price-input-group` | Input+Pop | `onMouseEnter` | Renderiza `price.history` (Array Map) |

| `pdf-download-action` | Action | `onClick` | `generatePDF()` (Disabled if not `PUBLISHED`) |

| `msg-error-logic` | Tooltip | `Conditional` | Mapea `rejectionCode` a string amigable. |



\### 3. Definición de Vistas (Tri-View)

1\.  \*\*Compact (`view-list-compact`)\*\*: Tabla de alta densidad. Prioriza `VIN` y `Price`.

2\.  \*\*Standard (`view-list-standard`)\*\*: Lista con detalles. Muestra historial de precios y miniaturas.

3\.  \*\*Grid (`view-grid-cards`)\*\*: Visual. Cards grandes con foco en estado de Mercado Pago.





