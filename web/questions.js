// Banco de preguntas originales de práctica. No son preguntas reales del examen.
// En las de opción, la respuesta correcta se escribe primero; la página mezcla el orden.
(function () {
const Q = [];
const add = (o) => { o.id = "Q" + String(Q.length + 1).padStart(3, "0"); Q.push(o); };
const S = (d, ref, q, opts, ex, extra) => add({ t: "single", d, ref, q, opts, ex, ...extra });
const M = (d, ref, q, ok, bad, ex, extra) => add({ t: "multi", d, ref, q, ok, bad, ex, ...extra });
const O = (d, ref, q, steps, bad, ex, extra) => add({ t: "order", d, ref, q, steps, bad, ex, ...extra });
const T = (d, ref, q, pairs, extraOpts, ex, extra) => add({ t: "match", d, ref, q, pairs, extraOpts, ex, ...extra });
const Y = (d, ref, q, rows, ex) => add({ t: "hot", d, ref, q, rows, ex });
const C = (d, ref, q, code, blanks, ex) => add({ t: "code", d, ref, q, code, blanks, ex });
// Active screen con desplegables: cada fila es [etiqueta, [correcta, ...otras]]
const D = (d, ref, q, rows, ex) => add({ t: "drop", d, ref, q, labels: rows.map(r => r[0]), blanks: rows.map(r => r[1]), ex });
// Active screen sobre una ventana simulada: campos { label, text } fijos, { label, opts } desplegable o { label, radio }; la primera es la correcta
const W = (d, ref, q, win, ex) => add({ t: "screen", d, ref, q, win, ex });
// Hot area: se hace clic sobre una zona (fila, pestaña o línea) de una ventana simulada
const H = (d, ref, q, win, correct, ex) => add({ t: "area", d, ref, q, win, correct, ex });

/* ───────── Dominio 1 ───────── */
S(1, "arc/3-decide-business-logic-data-placement",
 "Una empresa debe impedir que se apruebe un contrato si el proveedor tiene una factura vencida (otra tabla). Los contratos se actualizan desde una app model-driven, un flujo y un sistema externo por Web API. Si falla, no debe guardarse nada. ¿Qué recomiendas?",
 ["Un complemento síncrono sobre Update del contrato", "Una regla de negocio con ámbito Entidad", "Un flujo de nube automatizado que revierta el estado", "Validación con JavaScript en el formulario"],
 "Debe cumplirse en todos los canales, consultar otra tabla y cancelar la operación: eso pide un complemento síncrono. La regla de negocio no consulta filas relacionadas arbitrarias, el flujo actúa después de guardar y el script solo cubre el formulario.");
S(1, "arc/3-decide-business-logic-data-placement",
 "El inventario de piezas vive en un ERP que sigue siendo el sistema de registro. Los usuarios deben verlo en vistas de Dataverse y relacionarlo con órdenes de trabajo, sin copiar los datos. ¿Qué usas?",
 ["Una tabla virtual", "Una tabla elástica", "Una tabla estándar sincronizada cada hora", "Una llamada de conector al abrir cada formulario"],
 "La tabla virtual presenta datos externos como filas que participan en vistas y relaciones sin almacenarlos. Recuerda que no admite seguridad a nivel de fila: se controla en el origen.");
S(1, "arc/3-decide-business-logic-data-placement",
 "Sensores de una flota envían millones de lecturas semiestructuradas al día, con picos. Se consultan por vehículo y no necesitan transacciones entre tablas. ¿Qué tipo de tabla eliges?",
 ["Elástica", "Estándar", "Virtual", "Ninguna: un archivo adjunto por día"],
 "Las tablas elásticas están pensadas para ingesta masiva y con picos. A cambio no ofrecen atomicidad entre varias filas como las estándar.");
M(1, "arc/3-decide-business-logic-data-placement",
 "¿Cuáles de estos requisitos justifican un enfoque no determinista (agente)?",
 ["Clasificar por categoría un problema descrito en texto libre", "Resumir el historial de notas de un caso para quien lo atiende"],
 ["Calcular si un saldo alcanza para aprobar un pedido", "Aprobar un gasto sujeto a auditoría normativa", "Asignar un número correlativo a cada solicitud"],
 "El agente aporta cuando la entrada es ambigua o se genera texto. Cálculos, numeración y aprobaciones auditables deben ser deterministas.");
T(1, "arc/5-choose-ux-agent-approaches",
 "Relaciona cada requisito con la tecnología más adecuada.",
 [["Un control deslizante visual reutilizable en varios formularios", "Componente de código PCF"],
  ["Ocultar una columna según el valor de otra en un formulario model-driven", "Regla de negocio"],
  ["Una aplicación web con interfaz totalmente propia escrita en React", "Code app"],
  ["Ejecutar lógica al guardar para cualquier canal", "Complemento de Dataverse"]],
 ["Flujo de nube"],
 "PCF encapsula controles reutilizables; la regla de negocio cubre comportamiento simple de formulario sin código; la code app da control total de la interfaz; el complemento se ejecuta en el servidor.");
S(1, "arc/4-design-security-solution-components",
 "Un flujo que usa el conector de SQL y el de Dataverse deja de poder guardarse tras un cambio del administrador. ¿Cuál es la causa más probable?",
 ["Una directiva de datos puso los dos conectores en grupos que no pueden combinarse", "Falta el rol de seguridad del sistema en la tabla", "La solución está administrada", "El entorno alcanzó el límite de protección del servicio"],
 "Las directivas de datos clasifican conectores y bloquean combinaciones. Un problema de roles daría error al ejecutar, sobre filas concretas.");
S(1, "arc/4-design-security-solution-components",
 "Un proceso nocturno sin usuario debe actualizar solo la tabla Envíos. ¿Qué diseño de identidad es el mejor?",
 ["Entidad de servicio con usuario de aplicación y un rol personalizado limitado a Envíos", "La cuenta de un administrador del sistema", "Una cuenta de usuario compartida con contraseña rotada", "Entidad de servicio con el rol Administrador del sistema"],
 "Identidad no personal y privilegio mínimo.");
S(1, "cmp/5-design-monitoring-alerting",
 "Operaciones quiere enterarse cuando suben los fallos de flujos en el entorno y, además, poder rastrear la excepción concreta dentro de un complemento. ¿Qué combinación propones?",
 ["Alertas de supervisión de Power Platform y Application Insights", "Solo el historial de ejecución de cada flujo", "Solo Solution Checker", "Auditoría de Dataverse y vistas personalizadas"],
 "Las alertas de plataforma cubren la salud del entorno; Application Insights da el detalle de la causa.");
S(1, "alm/3-create-use-environment-variables",
 "La URL de un servicio y una clave secreta cambian entre desarrollo, pruebas y producción. ¿Cómo lo resuelves?",
 ["Variable de entorno de texto para la URL y de tipo secreto (Azure Key Vault) para la clave", "Guardar ambas como valor predeterminado dentro de la solución", "Editar el flujo a mano después de cada importación", "Una solución distinta por entorno"],
 "La definición viaja y el valor se fija por entorno. El secreto se referencia en Key Vault en lugar de viajar en texto.");
S(1, "alm/2-manage-solution-dependencies-layers",
 "Importas una actualización administrada que cambia una etiqueta, pero en producción sigue viéndose la anterior. ¿Qué es lo más probable?",
 ["Hay una capa no administrada sobre ese componente", "Las soluciones administradas nunca actualizan etiquetas", "Falta una dependencia", "La variable de entorno no tiene valor"],
 "La capa no administrada está por encima y gana. Revisa las capas del componente y elimina la personalización activa.");
S(1, "alm/2-manage-solution-dependencies-layers",
 "Intentas eliminar una columna y Dataverse lo bloquea. ¿Qué revisas primero?",
 ["Las dependencias del componente (formularios, vistas, flujos que lo usan)", "Los límites de protección de la API", "Las directivas de datos", "La licencia del usuario"],
 "El seguimiento de dependencias impide borrar un componente que otros necesitan.");
O(1, "alm/5-create-cicd-automations-build-tools",
 "Ordena las etapas de una canalización de Azure DevOps que lleva cambios de desarrollo a pruebas usando control de código fuente.",
 ["Exportar la solución desde desarrollo", "Desempaquetar la solución y confirmar los archivos en el repositorio", "Empaquetar la solución administrada desde el código fuente", "Importar en el entorno de pruebas"],
 ["Editar la solución directamente en pruebas", "Convertir la solución a no administrada en pruebas"],
 "Exportar → desempaquetar y versionar → empaquetar como administrada → importar. Nunca se edita en el destino.");
S(1, "alm/4-implement-extend-power-platform-pipelines",
 "Producción requiere que un responsable apruebe cada implementación y que la ejecute una identidad distinta del maker. ¿Qué configuras en Power Platform Pipelines?",
 ["Implementación delegada con aprobación en la etapa de producción", "Una validación previa a la exportación", "Una variable de entorno de aprobación", "Dos entornos host"],
 "La implementación delegada usa una entidad de servicio o el propietario de la etapa, y un flujo de aprobación responde con UpdateApprovalStatus.");
Y(1, "arc/3-decide-business-logic-data-placement",
 "Para cada afirmación, indica si es verdadera.",
 [["Las tablas virtuales admiten seguridad de Dataverse a nivel de fila.", false],
  ["Un complemento síncrono puede revertir la operación que lo disparó.", true],
  ["Los pasos de un flujo de nube son transaccionales de forma predeterminada.", false]],
 "Las tablas virtuales son propiedad de la organización; los flujos requieren compensación propia si fallan a mitad.");

/* ───────── Dominio 2 ───────── */
C(2, "cli/2-target-client-api-object-model",
 "Completa el controlador de cambio de columna para una app model-driven.",
 "function onCategoryChange(executionContext) {\n  const formContext = executionContext.{0}();\n  const value = formContext.{1}(\"contoso_category\").getValue();\n  formContext.getControl(\"contoso_allowance\").{2}(value !== null);\n}",
 [["getFormContext", "getGlobalContext", "getEventSource", "getDepth"], ["getAttribute", "getControl", "getTab", "getElementById"], ["setVisible", "setDisabled", "setValue", "setFocus"]],
 "getFormContext() devuelve el contexto del formulario; getAttribute da el valor de la columna y setVisible actúa sobre el control.");
S(2, "cli/2-target-client-api-object-model",
 "Debes filtrar un lookup solo después de que el usuario elija una categoría. El evento PreSearch no aparece en la pestaña Eventos. ¿Qué haces?",
 ["Registrar el controlador por código con addPreSearch", "Usar el evento OnLoad desde la pestaña Eventos y nada más", "Usar Xrm.Page.addPreSearch desde la consola", "Crear una regla de negocio de ámbito Entidad"],
 "Lo que la interfaz no expone, o lo condicional, se registra por código. Xrm.Page está en desuso.");
S(2, "cli/4-navigation-dialogs-notifications",
 "Antes de ejecutar una aprobación irreversible desde un botón de comando, quieres que el usuario confirme. ¿Qué método usas?",
 ["Xrm.Navigation.openConfirmDialog", "Xrm.Navigation.openAlertDialog", "formContext.ui.setFormNotification", "window.confirm"],
 "openConfirmDialog devuelve si se confirmó o se canceló. Una alerta o una notificación no piden decisión.");
S(2, "cli/3-script-web-api-commands",
 "Un comando debe ejecutar una acción de servidor y reutilizar una función que ya usas en el formulario. ¿Cómo defines el comando?",
 ["Con JavaScript", "Con Power Fx", "Con una regla de negocio", "Con un flujo desencadenado al abrir el formulario"],
 "Power Fx es para lógica simple basada en datos; para acciones con Web API y reutilizar bibliotecas, JavaScript.");
O(2, "pcf/2-demonstrate-lifecycle-configure-manifest",
 "Ordena las llamadas del ciclo de vida cuando un componente PCF se carga, el usuario elige un valor y luego sale del formulario.",
 ["init", "updateView", "getOutputs (tras notifyOutputChanged)", "destroy"],
 ["connectedCallback", "componentDidMount"],
 "init se ejecuta una vez, updateView pinta, getOutputs responde a notifyOutputChanged y destroy limpia.");
S(2, "pcf/3-implement-interfaces-platform-features",
 "Tu componente cambia su valor interno cuando el usuario hace clic, pero el formulario no se entera. ¿Qué falta?",
 ["Llamar a notifyOutputChanged()", "Llamar a destroy()", "Llamar a updateView() manualmente", "Declarar el componente como dataset"],
 "La salida se señala con el callback recibido en init; entonces el marco llama a getOutputs.");
M(2, "pcf/4-package-deploy-consume-component",
 "¿Qué dos comandos necesitas para preparar la solución que contendrá tu componente PCF? (Elige 2.)",
 ["pac solution init", "pac solution add-reference"],
 ["pac pcf init", "pac auth delete", "pac solution delete"],
 "pac pcf init crea el proyecto del componente, no la solución. solution init y add-reference crean el proyecto de solución y lo vinculan.");
S(2, "pcf/3-implement-interfaces-platform-features",
 "Un PCF llama a un servicio externo y declara su dominio en external-service-usage. ¿Qué consecuencia tiene?",
 ["El componente pasa a ser premium y afecta a las licencias de los usuarios", "Deja de poder usarse en apps model-driven", "Se desactiva el CSP del entorno", "No puede empaquetarse como administrado"],
 "Declarar un dominio externo habilitado convierte el componente en premium.");
S(2, "cac/2-configure-power-platform-connections",
 "Vas a mover una code app de desarrollo a producción. Sus orígenes de datos apuntan a un ID de conexión concreto. ¿Qué cambias?",
 ["Usar referencias de conexión", "Copiar el ID de conexión en una constante del código", "Crear una compilación distinta por entorno", "Compartir la conexión de desarrollo con producción"],
 "La referencia de conexión se resuelve en cada entorno sin recompilar.");
T(2, "cac/2-configure-power-platform-connections",
 "Relaciona cada término con su definición.",
 [["Define cómo Power Platform habla con un servicio externo", "Conector"],
  ["Instancia autenticada con las credenciales", "Conexión"],
  ["Lo que agregas a la code app para llamarlo desde tu código", "Origen de datos"]],
 ["Variable de entorno"],
 "Conector = contrato; conexión = credenciales; origen de datos = lo que consume la app.");
S(2, "cac/4-configure-cloud-flows-copilot-studio-agents",
 "Una code app debe preguntar a un agente de Copilot Studio y mostrar la respuesta en la misma pantalla. ¿Qué acción generada usas?",
 ["ExecuteCopilotAsyncV2", "Run_a_Child_Flow", "RetrieveEnvironmentVariableValue", "UpsertRequest"],
 "ExecuteCopilotAsyncV2 devuelve la respuesta del agente de forma síncrona.");
S(2, "cad/4-use-environment-variables",
 "La code app debe mostrar un correo de contacto distinto en cada entorno, con el mismo paquete. ¿Qué haces?",
 ["Leer la variable de entorno en ejecución con RetrieveEnvironmentVariableValue", "Escribir el correo en un archivo de configuración compilado", "Usar una variable PA_CLI_*", "Publicar un paquete por entorno"],
 "La función de Dataverse devuelve el valor actual del entorno. Las variables PA_CLI_* son de la herramienta, no de la solución.");
S(2, "cao/2-configure-content-security-policy",
 "La consola muestra: «violates the following Content Security Policy directive: connect-src 'none'». ¿Cuál es la solución correcta?",
 ["Un administrador del entorno añade el origen necesario a connect-src", "Añadir una etiqueta meta en tu index.html que permita *", "Desactivar CSP en todos los entornos", "Cambiar la llamada a HTTP sin cifrar"],
 "CSP se configura por entorno. Se añade solo el origen necesario; en connect-src el valor agregado reemplaza 'none'.");
Y(2, "cao/4-monitor-troubleshoot",
 "Indica si cada afirmación sobre el diagnóstico de code apps es verdadera.",
 [["Application Insights registra un fallo que impidió que la app llegara a cargar.", false],
  ["Monitor permite saber si un problema afecta a muchos usuarios o a uno.", true],
  ["Los ajustes de CSP afectan a todas las code apps del entorno.", true]],
 "Application Insights solo captura tras cargar la app. Monitor agrega todas las sesiones. CSP es por entorno.");
M(2, "cao/5-optimize-performance",
 "Una pantalla de historial de una code app tarda demasiado. ¿Qué dos cambios reducen los datos solicitados? (Elige 2.)",
 ["Seleccionar solo las columnas necesarias", "Filtrar y paginar en la llamada al servicio"],
 ["Traer todas las filas y filtrar en el navegador", "Repetir la consulta en cada renderizado", "Ampliar connect-src"],
 "select, filtro y paginación reducen transferencia y latencia.");
S(2, "cad/3-perform-dataverse-actions-functions",
 "Ya existe una API personalizada que calcula la elegibilidad. La code app necesita ese cálculo. ¿Qué haces?",
 ["Agregarla como operación y llamar al servicio generado, comprobando si es enlazada o no", "Reescribir el cálculo en TypeScript", "Llamar al complemento directamente desde el navegador", "Crear una columna calculada duplicada"],
 "Reutiliza la lógica del servidor; el tipo de enlace determina cómo se invoca.");
S(2, "cac/4-configure-cloud-flows-copilot-studio-agents",
 "Quieres que una code app desencadene un flujo de aprobación. ¿Qué condición debe cumplir el flujo?",
 ["Estar en una solución y usar el desencadenador de Power Apps", "Usar un desencadenador de recurrencia", "Estar en el entorno predeterminado sin solución", "Ser un flujo de escritorio"],
 "Solo los flujos compatibles (en solución y con desencadenador de Power Apps) pueden agregarse.");
S(2, "cao/3-package-deploy-share",
 "Un equipo debe poder usar la code app pero no modificarla. ¿Qué permiso concedes al compartir?",
 ["Uso (play)", "Edición", "Propietario", "Administrador del entorno"],
 "Se comparte con permiso de uso; edición solo para quienes la mantienen.");

/* ───────── Dominio 3 ───────── */
T(3, "plg/2-demonstrate-event-execution-pipeline-stages",
 "Relaciona cada necesidad con la etapa de la canalización.",
 [["Cancelar antes de que empiece la transacción", "PreValidation"],
  ["Modificar valores del Target antes de guardarlo", "PreOperation"],
  ["Ejecutar de forma asíncrona tras la operación", "PostOperation"]],
 ["MainOperation"],
 "MainOperation es de uso interno salvo API personalizadas y proveedores de tablas virtuales.");
S(3, "plg/4-implement-business-logic-images-service",
 "En Update necesitas saber si el estado pasó de «Pendiente» a «Aprobado». ¿Qué registras?",
 ["Una pre-image con la columna de estado", "Solo una post-image en Create", "Un segundo paso en Delete", "Una variable compartida en el cliente"],
 "La pre-image da el valor anterior; el Target trae el nuevo.");
Y(3, "plg/4-implement-business-logic-images-service",
 "Indica si cada afirmación sobre imágenes de entidad es verdadera.",
 [["En el mensaje Create no existe pre-image.", true],
  ["En el mensaje Delete existe post-image.", false],
  ["En Update puede haber pre-image y, en PostOperation, post-image.", true]],
 "No hay estado previo al crear ni posterior al eliminar.");
S(3, "plg/3-develop-plug-in-execution-context",
 "Un complemento actualiza la misma tabla que lo dispara y falla por límite de profundidad. ¿Qué combinación lo corrige mejor?",
 ["Limitar el paso con atributos de filtrado y no actualizar lo que lo dispara (revisando Depth)", "Subir el paso a PreValidation sin más cambios", "Hacer el complemento estático para recordar estado", "Aumentar el tiempo de espera de 2 minutos"],
 "El bucle se evita acotando el registro y la lógica. El límite de tiempo no se amplía y el complemento debe ser sin estado.");
S(3, "hrd/2-optimize-plug-in-performance",
 "Un paso síncrono llama a un servicio lento y a veces supera el límite. El resultado no se necesita de inmediato. ¿Qué haces?",
 ["Registrar la lógica como asíncrona", "Guardar el resultado en una variable estática", "Encadenar más pasos síncronos", "Ejecutarlo en PreValidation"],
 "Toda operación tiene un límite de 2 minutos; lo que no urge va en asíncrono.");
C(3, "plg/3-develop-plug-in-execution-context",
 "Completa el esqueleto del complemento.",
 "public class CheckAllowance : {0}\n{\n  public void Execute(IServiceProvider serviceProvider)\n  {\n    var context = (IPluginExecutionContext)serviceProvider.GetService(typeof(IPluginExecutionContext));\n    if (!IsAllowed(context))\n      throw new {1}(\"Sin saldo disponible.\");\n  }\n}",
 [["IPlugin", "IOrganizationService", "ITracingService", "IDisposable"], ["InvalidPluginExecutionException", "TimeoutException", "OrganizationServiceFault", "ArgumentException"]],
 "IPlugin define Execute; InvalidPluginExecutionException muestra el mensaje y cancela.");
S(3, "hrd/3-configure-custom-api-plug-in",
 "Necesitas una operación que solo lee y calcula un importe disponible, sin modificar datos. ¿Cómo la defines?",
 ["API personalizada como función", "API personalizada como acción", "Complemento sobre Retrieve de todas las tablas", "Flujo con desencadenador de recurrencia"],
 "Las funciones son de lectura (GET); las acciones pueden modificar datos (POST).");
S(3, "hrd/4-configure-business-events",
 "Quieres un evento de negocio OnRequestApproved que otros puedan escuchar y que no ejecute lógica propia. ¿Cómo configuras la API personalizada?",
 ["Sin complemento principal y tipo de paso de procesamiento permitido «Async Only»", "Con complemento principal y «None»", "Como función sin parámetros", "Como paso de complemento sobre Delete"],
 "Así los suscriptores reaccionan después, sin alterar la operación.");
S(3, "hrd/5-configure-managed-identity",
 "Un complemento debe leer un secreto de Azure Key Vault sin almacenar credenciales en Dataverse. ¿Qué configuras?",
 ["Identidad administrada de Power Platform con credenciales de identidad federada", "Un secreto de cliente en la configuración no segura del paso", "Una variable de entorno de texto con la clave", "Las credenciales de un administrador en el código"],
 "La identidad federada evita guardar secretos; además hay que conceder acceso al recurso en Azure.");
S(3, "api/4-implement-api-limit-retry-policies",
 "Una integración recibe 429 al cargar datos. ¿Qué debe hacer?",
 ["Esperar lo que indique Retry-After y reintentar", "Reintentar inmediatamente en más hilos", "Volver a pedir un token", "Cambiar a otro usuario administrador en bucle"],
 "429 es el límite de protección del servicio; la cabecera dice cuánto esperar.");
S(3, "dia/2-optimize-performance-concurrency",
 "Dos coordinadores editan la misma fila y el segundo sobrescribe al primero sin saberlo. ¿Qué implementas?",
 ["Concurrencia optimista con If-Match o ConcurrencyBehavior.IfRowVersionMatches", "Una política de reintento exponencial", "CreateMultiple", "Un caché en el cliente"],
 "Si la versión de fila cambió, Dataverse rechaza la escritura (412).");
S(3, "dia/2-optimize-performance-concurrency",
 "Debes crear una Solicitud (tabla estándar) y descontar un saldo (otra tabla estándar) con todo o nada desde un cliente Web API. ¿Qué usas?",
 ["Un change set dentro de una solicitud $batch", "Dos POST independientes", "Un $batch sin change set", "UpsertMultiple sobre la primera tabla"],
 "El change set es la unidad transaccional dentro del lote. Con tablas elásticas no sería atómico.");
S(3, "dia/3-implement-troubleshoot-oauth-authentication",
 "Una aplicación obtiene un token válido de Entra ID, pero Dataverse responde que no puede realizar la operación. ¿Qué revisas?",
 ["Que exista el usuario de aplicación y tenga el rol de seguridad adecuado", "Pedir un token nuevo en bucle", "El límite de 2 minutos", "La CSP del entorno"],
 "Autenticar no es autorizar: el fallo está en la capa de Dataverse.");
S(3, "fun/2-process-long-running-operations",
 "Una API HTTP en Azure Functions tarda 6 minutos y el llamador agota su tiempo. ¿Qué patrón aplicas?",
 ["Aceptar la petición y dejar que el cliente consulte el estado (Durable Functions)", "Aumentar los reintentos del llamador", "Dividir en dos llamadas síncronas de 3 minutos", "Mover la lógica a una regla de negocio"],
 "Aceptar y consultar desacopla la duración del trabajo de la conexión HTTP.");
S(3, "fun/3-implement-scheduled-event-driven-triggers",
 "Una función con temporizador hace una conciliación nocturna y a veces se ejecuta dos veces tras un despliegue. ¿Qué revisas?",
 ["Que runOnStartup no esté activado en producción", "Que el webhook use el puerto 8080", "Que la tabla sea virtual", "Que exista una clave alternativa en la función"],
 "Con runOnStartup la función se ejecuta en cada reinicio de la aplicación.");
O(3, "fun/4-authenticate-managed-identities",
 "Ordena los pasos para que una Azure Function acceda a Dataverse sin secretos.",
 ["Habilitar la identidad administrada en la function app", "Crear en Dataverse un usuario de aplicación para esa identidad", "Asignarle un rol personalizado con los privilegios mínimos", "Pedir el token desde el código y llamar a Dataverse"],
 ["Guardar un secreto de cliente en la configuración de la app"],
 "Identidad → usuario de aplicación → rol → token.");
S(3, "flo/2-implement-expressions-error-handling",
 "Quieres usar un valor predeterminado cuando un campo llega nulo en un flujo. ¿Qué función usas?",
 ["coalesce()", "concat()", "split()", "utcNow()"],
 "coalesce devuelve el primer argumento que no es nulo.");
S(3, "flo/2-implement-expressions-error-handling",
 "En un patrón Try/Catch, ¿cómo consigues que el ámbito Catch se ejecute solo cuando Try falla?",
 ["Configurando Run after del ámbito Catch", "Con una condición de desencadenador", "Con un flujo secundario", "Con control de concurrencia"],
 "Run after permite ejecutar según el resultado: con error, omitido o con tiempo agotado.");
S(3, "flo/3-configure-trigger-retry-policies",
 "Un flujo de Dataverse se dispara con cualquier edición, aunque solo importa el cambio de estado a Aprobado. ¿Qué haces?",
 ["Filtrar por columnas y añadir una condición de desencadenador", "Añadir una condición como última acción", "Reducir la política de reintento", "Convertirlo en flujo programado cada minuto"],
 "Así el flujo ni siquiera se ejecuta cuando no corresponde.");
M(3, "flo/4-develop-reusable-child-flows",
 "¿Qué dos requisitos debe cumplir un flujo secundario para reutilizarse bien? (Elige 2.)",
 ["Estar dentro de una solución", "Tener entradas y salidas definidas hacia el flujo principal"],
 ["Tener desencadenador de recurrencia", "Estar en un entorno distinto al del principal", "Llamarse igual que el principal"],
 "Fuera de una solución no aparece en Run a Child Flow.");
S(3, "mcp/3-inspect-tools-invoke-dataverse-operation",
 "Desde un cliente MCP necesitas consultar filas sin modificar nada. ¿Qué herramienta del servidor MCP de Dataverse usas?",
 ["read_query", "create_record", "delete_table", "update_record"],
 "read_query ejecuta consultas SELECT admitidas, dentro de los permisos del usuario.");
S(3, "agt/2-integrate-code-first-agents-power-platform-data",
 "Un agente de Foundry debe razonar combinando datos de Dataverse con correos y reuniones de Microsoft 365. ¿Qué evalúas?",
 ["Work IQ", "Solo el servidor MCP de Dataverse", "Una tabla elástica", "Power Platform Build Tools"],
 "Work IQ abarca Microsoft 365 y Dataverse; tiene facturación por uso.");
S(3, "agt/3-connect-custom-copilot-studio-agents",
 "Una aplicación web propia debe consumir directamente un agente de Copilot Studio. ¿Qué usas?",
 ["La biblioteca cliente de Copilot Studio del Microsoft 365 Agents SDK", "Un iframe del portal de makers", "El Plug-in Registration Tool", "Un webhook de Dataverse"],
 "Es la vía admitida para que el código consuma el agente.");
S(3, "dia/4-perform-asynchronous-logic-background-operations",
 "Un usuario lanza a demanda un recálculo pesado y la app debe saber cuándo termina. ¿Qué mecanismo encaja mejor?",
 ["Una API personalizada ejecutada como operación en segundo plano (preliminar)", "Un complemento síncrono en PreOperation", "Una regla de negocio", "Un paso asíncrono sobre Delete"],
 "La operación en segundo plano es trabajo bajo demanda cuyo estado se puede consultar.");

/* ───────── Dominio 4 ───────── */
S(4, "evt/2-publish-event-notification-service",
 "Solo debe publicarse un evento hacia Azure cuando el importe supere un umbral calculado. ¿Cómo publicas?",
 ["Desde un complemento con IServiceEndpointNotificationService", "Con un paso sin código en el Plug-in Registration Tool", "Con seguimiento de cambios", "Con una tabla virtual"],
 "El paso sin código publica siempre; la condición exige código.");
T(4, "evt/5-recommend-listening-options",
 "Relaciona cada destino con el punto de conexión recomendado.",
 [["Un servicio que puede necesitar responder de forma síncrona", "Webhook"],
  ["Un único proceso que vacía una cola duradera cuando está disponible", "Azure Service Bus"],
  ["Varios consumidores analíticos leen un flujo de alto volumen", "Azure Event Hubs"]],
 ["Variable de entorno"],
 "Respuesta directa, cola duradera o streaming con varios consumidores.");
Y(4, "evt/4-register-service-endpoints",
 "Indica si cada afirmación sobre puntos de conexión es verdadera.",
 [["Los pasos hacia Azure Service Bus pueden ser síncronos.", false],
  ["Los webhooks registrados usan los puertos 80 o 443.", true],
  ["Si el contexto supera 192 KB hacia Service Bus, pueden eliminarse las imágenes de entidad.", true]],
 "Service Bus es solo asíncrono y recorta InputParameters, ParentContext e imágenes en mensajes grandes.");
S(4, "syn/2-perform-data-synchronization-change-tracking",
 "Un sistema de compras debe traer cada noche solo los dispositivos cambiados o eliminados desde la última ejecución. ¿Qué usas?",
 ["Seguimiento de cambios guardando el delta link", "Filtrar por modifiedon únicamente", "Leer toda la tabla y comparar", "Una pre-image en Delete"],
 "Filtrar por fecha no informa las eliminaciones. El token puede caducar y habilitar el seguimiento no se revierte.");
S(4, "syn/4-synchronize-data-upsert-request-message",
 "Envías PATCH con una clave alternativa y la cabecera If-Match: *. El registro no existe. ¿Qué ocurre?",
 ["Responde 404 y no crea nada", "Crea el registro", "Responde 204 sin hacer nada", "Crea un duplicado"],
 "If-Match: * permite solo actualizar.");
S(4, "syn/3-develop-code-alternate-keys",
 "Un proveedor identifica equipos con su código y el almacén, y no conoce los GUID de Dataverse. ¿Qué defines?",
 ["Una clave alternativa compuesta por ambas columnas", "Una columna calculada con el GUID", "Una tabla elástica", "Una vista filtrada"],
 "La clave alternativa permite direccionar la fila con valores de negocio.");
S(4, "con/3-implement-authentication-custom-connectors",
 "La API de destino está protegida con Microsoft Entra ID. ¿Qué autenticación configuras en el conector?",
 ["OAuth 2.0", "Sin autenticación", "Básica", "Clave de API en la URL"],
 "Se usa el tipo que coincide con cómo el backend verifica al llamador.");
T(4, "con/4-modify-connector-behavior-runtime",
 "Relaciona cada necesidad con el mecanismo del conector.",
 [["Dirigir las llamadas a otro host en tiempo de ejecución", "Plantilla de directiva"],
  ["Ocultar un parámetro interno al maker", "Extensión x-ms-visibility"],
  ["Lógica condicional ligera sobre la respuesta, propia del conector", "Código personalizado"],
  ["Transformación pesada reutilizada por varios sistemas", "Azure Function"]],
 ["Seguimiento de cambios"],
 "Directivas para el tránsito, extensiones para el diseño, código en línea para lo ligero y Function para lo pesado.");
S(4, "con/5-transform-data-azure-function-custom-code",
 "¿Cuál de estos es un límite del código personalizado de un conector?",
 ["El script debe ocupar menos de 1 MB y completarse en 2 minutos", "Puede incluir varios proyectos .NET", "Puede usar cualquier paquete NuGet", "Se ejecuta en el navegador del usuario"],
 "Un solo archivo de script por conector y solo espacios de nombres admitidos de .NET Standard 2.0.");
S(4, "con/2-create-custom-connector-existing-api-definition",
 "Ya tienes un documento OpenAPI 2.0 de tu servicio REST. ¿Cuál es la forma más directa de crear el conector?",
 ["Importar la definición OpenAPI", "Escribir cada operación a mano", "Crear una tabla virtual", "Registrar un webhook"],
 "La importación genera operaciones y esquemas a partir de la definición.");

/* ───────── Caso práctico ───────── */
window.CASES = { clinic: { title: "Caso: Clínicas Robledo", tabs: [
  ["Visión general", "Clínicas Robledo gestiona turnos y equipamiento médico en 12 sedes con unos 900 usuarios. Cada sede tiene un presupuesto anual de compras."],
  ["Entorno actual", "Aplicación: app model-driven sobre Dataverse, con un entorno de desarrollo, uno de pruebas y uno de producción.\nInventario: el sistema oficial es un ERP externo con una API REST protegida por Microsoft Entra ID y descrita con OpenAPI 2.0.\nIntegraciones: un portal de proveedores crea pedidos por la Web API."],
  ["Planteamiento del problema", "Hoy se copian existencias a mano, algunos pedidos superan el presupuesto y los cambios se hacen directamente en producción."],
  ["Requisitos funcionales", "R1. Ver el inventario del ERP como filas relacionables con los pedidos, sin copiar datos.\nR2. Un pedido nunca puede superar el presupuesto de la sede, se cree desde donde se cree.\nR3. Cada pedido aprobado debe entrar en una cola que un proceso de compras consume cuando está disponible.\nR4. El paso a producción requiere aprobación."],
  ["Requisitos técnicos", "No se almacenan secretos en código ni en Dataverse. Las URL cambian por entorno. Se prefiere la opción con menos mantenimiento que cumpla el requisito."]
]}};
S(1, "arc/3-decide-business-logic-data-placement", "¿Qué solución cumple R1?", ["Tabla virtual", "Tabla estándar con importación nocturna", "Tabla elástica", "Conector llamado desde cada formulario"], "La tabla virtual muestra el dato externo como fila relacionable sin copiarlo.", { cs: "clinic" });
S(3, "plg/2-demonstrate-event-execution-pipeline-stages", "¿Qué implementas para R2?", ["Complemento síncrono sobre los pedidos", "Script de cliente en el formulario", "Flujo que anule pedidos excedidos", "Columna obligatoria"], "Debe cumplirse en todos los canales (también el portal) y antes de guardar.", { cs: "clinic" });
S(4, "evt/5-recommend-listening-options", "¿Qué destino eliges para R3?", ["Azure Service Bus", "Webhook", "Azure Event Hubs", "Correo al área de compras"], "Un consumidor, cola duradera y sin respuesta síncrona.", { cs: "clinic" });
T(1, "alm/3-create-use-environment-variables", "Relaciona cada necesidad del equipo con el elemento que debes usar.",
 [["La URL base del ERP, distinta en cada entorno", "Variable de entorno de texto"],
  ["El secreto de cliente que no puede guardarse en Dataverse", "Variable de entorno de tipo secreto (Azure Key Vault)"],
  ["Llamar a la API REST del ERP desde un flujo", "Conector personalizado"]],
 ["Tabla elástica", "Valor fijo dentro del flujo"], "La definición viaja con la solución; el valor y el secreto se resuelven en cada entorno.");
Object.assign(Q[Q.length - 1], { cs: "clinic", leftHead: "Elementos", rightHead: "Necesidad" });
M(4, "con/3-implement-authentication-custom-connectors", "Vas a crear el conector para el ERP. ¿Qué dos acciones realizas? (Elige 2.)",
 ["Importar la definición OpenAPI del ERP", "Configurar la autenticación OAuth 2.0 con Microsoft Entra ID"],
 ["Elegir «Sin autenticación» y filtrar por IP en la app", "Escribir cada operación a mano en una tabla virtual", "Guardar el secreto en una columna de texto"],
 "Ya existe la definición y la API se protege con Entra ID.", { cs: "clinic" });
S(1, "alm/4-implement-extend-power-platform-pipelines", "¿Cómo cumples R4 con el menor mantenimiento?", ["Canalizaciones de Power Platform con una extensión de aprobación", "Exportar e importar a mano tras un correo", "Editar directamente en producción", "Un script propio sin control de versiones"], "Las canalizaciones ofrecen el punto de aprobación integrado.", { cs: "clinic" });

/* ───────── Active screen (ventanas y desplegables) ───────── */
W(3, "plg/5-register-plug-in-components-registration-tool",
 "Registras un complemento que debe rechazar un cambio de estado de un contrato cuando no hay presupuesto. Debe cancelar antes de que empiece la transacción y no ejecutarse por cambios en otras columnas. Configura el paso.",
 { title: "Register New Step", fields: [
  { label: "Message", opts: ["Update", "Create", "Delete", "Retrieve"] },
  { label: "Primary Entity", text: "contoso_contract" },
  { label: "Filtering Attributes", opts: ["statuscode", "All Attributes", "name", "createdon"] },
  { label: "Event Pipeline Stage", opts: ["PreValidation", "PostOperation", "MainOperation"] },
  { label: "Execution Mode", radio: ["Synchronous", "Asynchronous"] }]},
 "Cambio de estado = Update filtrado por statuscode. Cancelar antes de la transacción = PreValidation, y para cancelar debe ser síncrono.");
W(3, "hrd/3-configure-custom-api-plug-in",
 "Necesitas una operación que calcule la elegibilidad de una solicitud concreta sin modificar datos. Otros equipos no deben poder añadirle pasos. Configura la API personalizada.",
 { title: "New Custom API", fields: [
  { label: "Unique Name", text: "contoso_CheckEligibility" },
  { label: "Binding Type", opts: ["Entity", "Global", "Entity Collection"] },
  { label: "Bound Entity Logical Name", text: "contoso_request" },
  { label: "Is Function", radio: ["Yes", "No"] },
  { label: "Allowed Custom Processing Step Type", opts: ["None", "Async Only", "Sync and Async"] }]},
 "Sobre un registro = enlazada a entidad. Solo lee = función. Nadie puede añadir pasos = None.");
W(4, "evt/4-register-service-endpoints",
 "Debes notificar a una Azure Function que valida una clave en el parámetro «code» de la URL. El usuario no debe esperar la respuesta. Completa el registro.",
 { title: "Register New Web Hook", fields: [
  { label: "Name", text: "AvailabilityHook" },
  { label: "Endpoint URL", text: "https://contoso-fn.azurewebsites.net/api/availability" },
  { label: "Authentication", opts: ["WebhookKey", "HttpHeader", "HttpQueryString"] },
  { label: "Execution Mode del paso", radio: ["Asynchronous", "Synchronous"] }]},
 "WebhookKey envía un único valor en la query con la clave «code», justo lo que espera la función. Asíncrono para no bloquear.");
W(1, "alm/3-create-use-environment-variables",
 "Una clave de API distinta por entorno no puede guardarse en Dataverse. Crea la variable de entorno.",
 { title: "New environment variable", fields: [
  { label: "Display name", text: "Stock API key" },
  { label: "Data Type", opts: ["Secret", "Text", "JSON", "Data source"] },
  { label: "Secret Store", opts: ["Azure Key Vault", "Dataverse", "Archivo de la solución"] }]},
 "El tipo Secret guarda en la solución una referencia a Azure Key Vault, no el valor.");

D(1, "arc/3-decide-business-logic-data-placement", "Para cada requisito, elige dónde poner la lógica.",
 [["Validación que todos los canales deben cumplir y que puede revertir", ["Complemento", "Flujo de nube", "Power Fx", "Azure Function"]],
  ["Secuencia con varios conectores sin bloquear la app", ["Flujo de nube", "Complemento", "Power Fx", "Regla de negocio"]],
  ["Respuesta instantánea mientras el usuario escribe en una canvas app", ["Power Fx", "Complemento", "Flujo de nube", "Azure Function"]],
  ["Cómputo pesado con una librería especializada", ["Azure Function", "Regla de negocio", "Power Fx", "Complemento"]]],
 "Cada ubicación equilibra velocidad, transacción y reutilización.");
D(3, "dia/2-optimize-performance-concurrency", "Completa el diseño de la integración.",
 [["Ante una respuesta 429, el cliente debe", ["esperar Retry-After", "reintentar de inmediato", "pedir otro token"]],
  ["Para no sobrescribir cambios de otro usuario, se envía", ["If-Match con el ETag", "If-None-Match: *", "Prefer: odata.track-changes"]],
  ["Para que dos escrituras sean todo o nada, se usa", ["un change set", "dos solicitudes POST", "un flujo secundario"]]],
 "Cada patrón resuelve un fallo distinto: limitación, concurrencia y transacción.");
D(2, "cao/2-configure-content-security-policy", "Elige la directiva CSP que controla cada comportamiento de una code app.",
 [["Llamadas fetch a un servicio externo", ["connect-src", "script-src", "img-src", "frame-ancestors"]],
  ["Qué sitios pueden incrustar la app", ["frame-ancestors", "frame-src", "connect-src", "default-src"]],
  ["Desde dónde se cargan scripts", ["script-src", "style-src", "connect-src", "font-src"]]],
 "connect-src vale 'none' por defecto; frame-ancestors decide quién incrusta.");
D(2, "pcf/2-demonstrate-lifecycle-configure-manifest", "Elige el método del ciclo de vida de PCF para cada tarea.",
 [["Guardar la referencia a notifyOutputChanged", ["init", "updateView", "getOutputs", "destroy"]],
  ["Repintar cuando cambian los datos del formulario", ["updateView", "init", "getOutputs", "destroy"]],
  ["Devolver al marco el valor elegido", ["getOutputs", "updateView", "init", "destroy"]],
  ["Quitar escuchadores de eventos", ["destroy", "init", "updateView", "getOutputs"]]],
 "init una vez, updateView ante cambios, getOutputs para salidas, destroy para limpiar.");

/* ───────── Hot area ───────── */
H(2, "cao/2-configure-content-security-policy",
 "Una code app no puede llamar a https://stock.contoso.example. Selecciona la directiva que hay que modificar.",
 { title: "Content security policy", mix: true, head: ["Directiva", "Valor actual"], items: [["frame-ancestors", "'self' https://*.powerapps.com"], ["script-src", "'self' <platform>"], ["img-src", "'self' data: <platform>"], ["connect-src", "'none'"], ["style-src", "'self' 'unsafe-inline'"]] },
 [3], "Las llamadas salientes las gobierna connect-src.");
H(1, "alm/2-manage-solution-dependencies-layers",
 "Importaste ContosoFix con una etiqueta nueva, pero se sigue viendo la anterior. Selecciona la capa que debes quitar.",
 { title: "Solution layers: columna «Prioridad»", head: ["Orden", "Solución", "Tipo"], items: [["4", "Active", "Unmanaged"], ["3", "ContosoFix", "Managed"], ["2", "ContosoBase", "Managed"], ["1", "System", "Managed"]] },
 [0], "La capa Active (no administrada) queda por encima y tapa la administrada.");
H(4, "con/4-modify-connector-behavior-runtime",
 "Quieres enrutar las llamadas de un conector a otro host con una plantilla, sin escribir código. Selecciona la pestaña donde la añades.",
 { title: "Custom connector: Availability", tabs: true, items: ["1. General", "2. Security", "3. Definition", "4. Code", "5. Test"] },
 [2], "Las plantillas de directivas se añaden desde Definition con New policy.");
H(3, "plg/2-demonstrate-event-execution-pipeline-stages",
 "Selecciona las dos etapas en las que puedes registrar un complemento que se ejecute dentro de la transacción de la operación original.",
 { title: "Event execution pipeline", mix: true, items: ["10. PreValidation", "20. PreOperation", "30. MainOperation", "40. PostOperation"] },
 [1, 3], "PreValidation ocurre antes de la transacción y MainOperation es de uso interno.");
H(3, "api/4-implement-api-limit-retry-policies",
 "Este código debe respetar los límites de protección del servicio. Selecciona la línea incorrecta.",
 { title: "RetryHandler.cs", code: true, items: ["var response = await client.SendAsync(request);", "if (response.StatusCode == (HttpStatusCode)429)", "{", "    await Task.Delay(100);", "    response = await client.SendAsync(Clone(request));", "}"] },
 [3], "La espera debe salir de la cabecera Retry-After, no de un valor fijo.");

/* ───────── Exhibits (pestañas) ───────── */
S(3, "plg/3-develop-plug-in-execution-context",
 "En producción, el complemento del exhibit a veces procesa datos de otra solicitud. ¿Qué cambio lo corrige?",
 ["Resolver el contexto en una variable local dentro de Execute", "Registrar el paso como asíncrono", "Añadir un lock alrededor de Execute", "Subir el paso a PreValidation"],
 "Las instancias se reutilizan: el complemento debe ser sin estado.",
 { exh: [["Código", "public class CheckAllowance : IPlugin\n{\n    private static IPluginExecutionContext context;\n\n    public void Execute(IServiceProvider provider)\n    {\n        context = (IPluginExecutionContext)\n            provider.GetService(typeof(IPluginExecutionContext));\n        Validate(context.InputParameters);\n    }\n}"]] });
S(3, "api/4-implement-api-limit-retry-policies",
 "Una carga masiva recibe la respuesta del exhibit. ¿Qué debe hacer el cliente?",
 ["Esperar 37 segundos y reintentar", "Reintentar de inmediato con más conexiones", "Renovar el token de acceso", "Dar la fila por guardada y continuar"],
 "429 indica limitación y Retry-After dice cuántos segundos esperar.",
 { exh: [["Respuesta", "HTTP/1.1 429 Too Many Requests\nRetry-After: 37\nContent-Type: application/json"]] });
add({ t: "hot", d: 3, ref: "hrd/2-optimize-plug-in-performance", q: "Un complemento falla en producción. Revisa los exhibits e indica si cada afirmación es verdadera.",
 rows: [["Limitar los atributos de filtrado ayuda a evitar que el paso se vuelva a disparar.", true], ["Pasar el paso a asíncrono resuelve por sí solo el bucle.", false], ["La propiedad Depth permite detectar la reentrada.", true]],
 exh: [["Paso registrado", "Message: Update\nPrimary Entity: contoso_request\nFiltering Attributes: (todos)\nStage: PostOperation\nMode: Synchronous"], ["Código", "request[\"contoso_checkedon\"] = DateTime.UtcNow;\nservice.Update(request);"], ["Traza", "The workflow job was canceled because the workflow that\nstarted it included an infinite loop. Depth limit reached."]],
 ex: "El complemento actualiza la misma tabla que lo dispara y el paso no filtra columnas." });
M(2, "pcf/3-implement-interfaces-platform-features", "Revisa el manifiesto del exhibit. ¿Qué dos afirmaciones son correctas? (Elige 2.)",
 ["El componente declara que llama a un dominio externo", "El componente se considera premium"],
 ["Solo puede usarse en apps model-driven", "Desactiva la CSP del entorno", "Es un componente de tipo dataset"],
 "Un external-service-usage habilitado con dominios convierte el componente en premium.",
 { exh: [["ControlManifest.Input.xml", "<control namespace=\"Contoso\" constructor=\"StockPicker\" version=\"1.0.0\">\n  <external-service-usage enabled=\"true\">\n    <domain>stock.contoso.example</domain>\n  </external-service-usage>\n  <property name=\"deviceId\" of-type=\"SingleLine.Text\" usage=\"bound\" />\n</control>"]] });
S(2, "cao/6-review-content-security-policy-results",
 "Los usuarios ven que la consulta de existencias no termina. Con la información del exhibit, ¿qué haces?",
 ["Pedir a un administrador que añada el origen a connect-src", "Aumentar el tiempo de espera de la llamada", "Añadir una etiqueta meta que permita cualquier origen", "Volver a publicar la app sin cambios"],
 "El navegador bloquea la llamada por CSP, que se configura en el entorno.",
 { exh: [["Consola", "Connecting to 'https://stock.contoso-devices.example.com' violates\nthe following Content Security Policy directive: \"connect-src 'none'\""]] });

O(3, "plg/5-register-plug-in-components-registration-tool", "Ordena las acciones para que un complemento nuevo compare el valor anterior de una columna al actualizar.",
 ["Compilar el ensamblado firmado", "Registrar el ensamblado", "Registrar el paso sobre Update", "Registrar una pre-image en el paso"],
 ["Registrar una post-image en un paso de Create", "Crear un flujo secundario"], "La imagen se registra sobre un paso, y el paso necesita el ensamblado registrado.");
O(4, "con/2-create-custom-connector-existing-api-definition", "Ordena los pasos para poner en uso un conector a partir de una definición OpenAPI.",
 ["Importar la definición OpenAPI", "Configurar la autenticación", "Crear el conector", "Crear una conexión y probar una operación"],
 ["Registrar un webhook", "Publicar una tabla virtual"], "Primero se define, luego se crea y por último se prueba con una conexión.");
M(3, "flo/3-configure-trigger-retry-policies", "Un flujo de Dataverse se ejecuta de más y falla ante cortes breves. ¿Qué dos cambios haces? (Elige 2.)",
 ["Añadir filtro de columnas y condición de desencadenador", "Configurar una política de reintento exponencial"],
 ["Convertirlo en recurrencia cada minuto", "Quitar el ámbito Catch", "Usar la cuenta personal de un administrador"],
 "Filtrar evita ejecuciones innecesarias y el reintento absorbe fallos transitorios.");

/* ───────── Series problema-solución (no se puede volver atrás) ───────── */
const Z = (series, d, ref, escenario, prop, yes, ex) => add({ t: "yn", d, ref, q: escenario + "\n\nSolución propuesta: " + prop + "\n\n¿La solución cumple el objetivo?", yes, ex, series });
const escenario = "Una empresa necesita que, al aprobarse una solicitud, se notifique a un servicio externo que tarda hasta 90 segundos en responder. El guardado del usuario no debe quedar bloqueado.";
const REF = "hrd/2-optimize-plug-in-performance";
Z("s1", 3, REF, escenario, "Registrar un complemento síncrono en PostOperation que llame al servicio y espere la respuesta.", false, "Es síncrono: el usuario queda bloqueado hasta que el servicio responda.");
Z("s1", 3, REF, escenario, "Usar un flujo de nube automatizado que se active al cambiar el estado y llame al servicio.", true, "El flujo es asíncrono y no bloquea el guardado.");
Z("s1", 3, REF, escenario, "Añadir JavaScript en OnSave que llame al servicio y cancele el guardado hasta recibir respuesta.", false, "Bloquea al usuario y solo cubre el formulario.");
Z("s1", 3, REF, escenario, "Registrar un complemento asíncrono en PostOperation que llame al servicio.", true, "Se ejecuta fuera de la transacción, sin bloquear al usuario, y 90 segundos están dentro del límite de 2 minutos.");

window.QB = { S, M, O, T, Y, C, D, W, H, Z };
window.QUESTIONS = Q;
})();
