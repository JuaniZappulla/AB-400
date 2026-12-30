// Fichas de estudio AB-400. Habilidades según la guía oficial (vigente desde el 16-10-2026).
// Los textos son resúmenes propios; cada ficha enlaza a la unidad oficial de Microsoft Learn.
window.MODULES = {
  arc: "design-power-platform-architectures", cmp: "design-power-platform-components", alm: "deliver-solutions-governed-alm",
  cad: "build-dataverse-code-apps", cac: "connect-code-apps-platform-services", cao: "deploy-operate-code-apps",
  cli: "apply-client-logic-model-driven-apps", pcf: "build-power-apps-component-framework-code-components",
  dev: "get-started-power-platform-development", plg: "implement-dataverse-plug-ins", hrd: "harden-dataverse-extensions",
  api: "perform-dataverse-api-operations", dia: "diagnose-dataverse-api-failures", fun: "process-workloads-azure-functions",
  flo: "implement-resilient-cloud-flows", mcp: "consume-dataverse-mcp-servers", agt: "integrate-custom-agents-power-platform",
  evt: "publish-dataverse-events", syn: "synchronize-external-data-dataverse", con: "build-power-platform-custom-connectors"
};

// Cada ficha: [título, nota, referencia "módulo/unidad"]
window.STUDY = [
{ id: 1, name: "Crear soluciones de Power Platform", weight: "15–20%", groups: [
  { name: "Arquitectura técnica", items: [
    ["Identificar componentes y su forma de implementación", "Descompón el requisito en datos, lógica, seguridad, integración y experiencia de usuario. Evalúa cada parte por separado antes de elegir tecnología.", "arc/2-analyze-architecture-out-of-box-fit"],
    ["Diseñar autenticación y autorización", "Autenticación (quién es) y autorización (qué puede hacer) se diseñan aparte. Los procesos desatendidos usan una entidad de servicio con usuario de aplicación y un rol de mínimo privilegio.", "arc/4-design-security-solution-components"],
    ["Decidir si basta la funcionalidad lista para usar", "Primero tablas estándar, reglas de negocio, vistas, plantillas y conectores existentes. El código se justifica solo cuando hay un requisito que eso no cubre.", "arc/2-analyze-architecture-out-of-box-fit"],
    ["Decidir dónde va la lógica de negocio", "Power Fx o cliente: respuesta inmediata, sin garantía transaccional. Regla de negocio: validación simple. Complemento: debe cumplirse para todos los canales y poder revertir. Flujo: asíncrono y con varios conectores. Azure: cómputo pesado.", "arc/3-decide-business-logic-data-placement"],
    ["Elegir tabla estándar, virtual, elástica o conector", "Estándar: datos propios, relacionales y transaccionales. Virtual: el dato vive fuera y debe verse como fila (sin seguridad a nivel de fila). Elástica: gran volumen o picos. Conector: consultar en el momento sin almacenar.", "arc/3-decide-business-logic-data-placement"],
    ["Evaluar el impacto de la seguridad de la plataforma", "Entornos administrados y directivas de datos limitan qué conectores se pueden combinar. Roles, equipos, unidades de negocio y uso compartido de filas definen quién ve qué. Los cambios de alcance organizativo se escalan.", "arc/4-design-security-solution-components"],
    ["Determinista o no determinista", "Regla explícita cuando el resultado debe ser repetible y auditable. Agente solo cuando la entrada es ambigua, como texto libre. Nunca dejes a un agente una aprobación sensible a cumplimiento.", "arc/3-decide-business-logic-data-placement"],
    ["Elegir la tecnología de experiencia de usuario", "PCF: control reutilizable dentro de una app. Code app: aplicación web completa con código propio. Página generativa: andamiaje desde lenguaje natural. Web resource: HTML o JS en model-driven. Widgets de app MCP y agentes de app: en versión preliminar según el curso.", "arc/5-choose-ux-agent-approaches"],
    ["Microsoft Foundry o Copilot Studio", "Copilot Studio para agentes low-code gestionados en Power Platform. Foundry cuando necesitas control de código sobre modelo, herramientas y orquestación.", "arc/5-choose-ux-agent-approaches"]
  ]},
  { name: "Componentes de la solución", items: [
    ["Componentes reutilizables de Power Apps", "Elige entre página generativa, control PCF y script de cliente según si necesitas una pantalla, un control visual reutilizable o comportamiento sobre el formulario.", "cmp/2-design-power-apps-dataverse-components"],
    ["Conectores personalizados y servidores MCP", "Un conector expone una API REST a apps y flujos. Un servidor MCP expone herramientas que los agentes descubren e invocan.", "cmp/3-design-connectors-mcp-integrations"],
    ["Complementos y API personalizadas", "El complemento reacciona a una operación de datos. La API personalizada define una operación propia con contrato de entrada y salida que se puede llamar directamente.", "cmp/2-design-power-apps-dataverse-components"],
    ["Flujos de nube y flujos de Copilot Studio", "Ambos automatizan. Decide según quién lo invoca: eventos y procesos de negocio frente a pasos que un agente necesita ejecutar.", "cmp/4-design-automations-code-apps-agents"],
    ["Integraciones entrantes y salientes", "Entrante: Web API, API personalizada, Azure Functions. Saliente: webhooks, Service Bus, Event Hubs, conectores.", "cmp/3-design-connectors-mcp-integrations"],
    ["Interfaces con code apps", "Una code app se justifica cuando las apps creadas por makers no dan el control de interfaz que necesitas.", "cmp/4-design-automations-code-apps-agents"],
    ["Agentes personalizados integrados", "Un buen agente compone lo que ya existe (servidor MCP, API personalizada, flujo) en lugar de duplicar su lógica.", "cmp/4-design-automations-code-apps-agents"],
    ["Supervisión y alertas", "Las alertas de supervisión de Power Platform dan señales de salud de todo el entorno. Application Insights rastrea la causa exacta dentro de tus componentes. Se usan en capas.", "cmp/5-design-monitoring-alerting"]
  ]},
  { name: "Administración del ciclo de vida (ALM)", items: [
    ["Administrar dependencias de soluciones", "Dataverse registra dependencias de solución, publicadas y sin publicar. Revísalas para entender por qué no puedes eliminar un componente o importar una solución.", "alm/2-manage-solution-dependencies-layers"],
    ["Crear y usar variables de entorno", "La definición viaja con la solución y el valor actual es propio de cada entorno. Para secretos usa el tipo que referencia Azure Key Vault.", "alm/3-create-use-environment-variables"],
    ["Administrar capas de solución", "Las capas no administradas quedan por encima de las administradas. Si un cambio importado no se ve, busca una personalización no administrada que lo tape.", "alm/2-manage-solution-dependencies-layers"],
    ["Implementar y extender canalizaciones", "Entorno host, desarrollo y destinos en orden fijo. Las extensiones (validación previa a la exportación, implementación delegada, aprobación, paso previo a implementar) se construyen con flujos.", "alm/4-implement-extend-power-platform-pipelines"],
    ["CI/CD con Power Platform Build Tools", "Tareas de Azure DevOps para exportar, desempaquetar, empaquetar, comprobar con Solution Checker, versionar e importar. El control de código fuente guarda la solución desempaquetada.", "alm/5-create-cicd-automations-build-tools"]
  ]}
]},
{ id: 2, name: "Extender la experiencia de usuario", weight: "25–30%", groups: [
  { name: "Scripts de cliente en apps model-driven", items: [
    ["Modelo de objetos de la Client API", "Obtén formContext con executionContext.getFormContext(). Xrm.Page está en desuso. El objeto global Xrm se usa para navegación y Web API.", "cli/2-target-client-api-object-model"],
    ["Registrar controladores de eventos", "Desde la pestaña Eventos si el evento aparece ahí (marca pasar el contexto de ejecución). Por código (addOnChange, addPreSearch) si no aparece o si hay que añadirlo o quitarlo en tiempo de ejecución.", "cli/2-target-client-api-object-model"],
    ["Llamar a la Web API desde el cliente", "Xrm.WebApi es asíncrono y devuelve promesas. Úsalo para leer y escribir filas desde el formulario sin montar la autenticación a mano.", "cli/3-script-web-api-commands"],
    ["Configurar comandos y botones", "Power Fx para lógica simple basada en datos. JavaScript si necesitas Web API directa, acciones de servidor o reutilizar funciones de formulario.", "cli/3-script-web-api-commands"],
    ["Navegación, diálogos y notificaciones", "navigateTo abre sin perder el formulario y openConfirmDialog confirma antes de actuar. Elige la notificación por alcance: columna, formulario o aplicación.", "cli/4-navigation-dialogs-notifications"]
  ]},
  { name: "Componentes de código PCF", items: [
    ["Eventos del ciclo de vida", "init (una vez, recibe notifyOutputChanged), updateView (cambian datos o contexto), getOutputs (devuelve valores) y destroy (libera recursos).", "pcf/2-demonstrate-lifecycle-configure-manifest"],
    ["Configurar el manifiesto", "ControlManifest.Input.xml declara propiedades bound o input, o un dataset. Eso decide si es un componente de campo o de conjunto de datos.", "pcf/2-demonstrate-lifecycle-configure-manifest"],
    ["Implementar las interfaces", "context.parameters da las entradas. Al llamar a notifyOutputChanged el marco invoca getOutputs. updatedProperties permite reaccionar solo a lo que cambió.", "pcf/3-implement-interfaces-platform-features"],
    ["Empaquetar, implementar y consumir", "Prueba con el test harness y pac pcf push. Para distribuir: pac solution init, pac solution add-reference, compilar (administrada o no) e importar.", "pcf/4-package-deploy-consume-component"],
    ["Device, Utility y Web API en PCF", "En model-driven se declaran en feature-usage. Declarar dominios externos (external-service-usage) convierte el componente en premium.", "pcf/3-implement-interfaces-platform-features"]
  ]},
  { name: "Creación de code apps", items: [
    ["Conexiones de Power Platform", "Conector (contrato), conexión (instancia autenticada) y origen de datos (lo que agregas a la app). La CLI genera modelo y servicio con tipos. Usa referencias de conexión para mover entre entornos.", "cac/2-configure-power-platform-connections"],
    ["Tablas de Dataverse", "Cada tabla se agrega como origen de datos propio y genera modelo y servicio con create, get, getAll, update y delete.", "cad/2-configure-dataverse-tables"],
    ["Operaciones de tabla y metadatos", "Al crear envía solo lo que se define y al actualizar solo lo que cambió. Los metadatos dan etiquetas, obligatoriedad y relaciones que varían por organización.", "cac/3-perform-table-metadata-operations-dataverse"],
    ["Acciones y funciones de Dataverse", "Confirma si la acción, función o API personalizada es enlazada o no enlazada antes de agregarla y llama al servicio generado.", "cad/3-perform-dataverse-actions-functions"],
    ["Flujos de nube desde code apps", "El flujo debe pertenecer a una solución y usar el desencadenador de Power Apps.", "cac/4-configure-cloud-flows-copilot-studio-agents"],
    ["Agentes de Copilot Studio desde code apps", "El agente debe estar publicado. ExecuteCopilotAsyncV2 es la acción que devuelve la respuesta de forma síncrona.", "cac/4-configure-cloud-flows-copilot-studio-agents"],
    ["Variables de entorno en code apps", "Las referencias @envvar: aplican a orígenes de datos. En tiempo de ejecución se lee con RetrieveEnvironmentVariableValue y el nombre de esquema. No las confundas con las variables PA_CLI_*.", "cad/4-use-environment-variables"]
  ]},
  { name: "Implementación y administración de code apps", items: [
    ["Directiva de seguridad de contenido (CSP)", "Se configura por entorno y la aplica un administrador. connect-src vale 'none' por defecto y lo que agregas ahí reemplaza el valor, no se combina.", "cao/2-configure-content-security-policy"],
    ["Supervisión con Application Insights", "Da detalle por solicitud y sesión (URL, método, duración, código). Solo captura cuando la app ya cargó: un fallo de arranque no aparece.", "cao/4-monitor-troubleshoot"],
    ["Empaquetar, implementar y compartir", "Empaqueta en una solución de Dataverse y publica a mano o por canalización. Comparte con permiso de uso o de edición.", "cao/3-package-deploy-share"],
    ["Diagnosticar con Monitor y el navegador", "Monitor (entorno) dice si el problema es general o de un usuario. DevTools muestra errores de CSP y la petición concreta.", "cao/4-monitor-troubleshoot"],
    ["Optimizar rendimiento", "Pide menos datos con select, filtro y paginación en las llamadas generadas. Cuida el tiempo hasta interactividad y la latencia de datos.", "cao/5-optimize-performance"]
  ]}
]},
{ id: 3, name: "Extender Microsoft Power Platform", weight: "35–40%", groups: [
  { name: "Complementos (plug-ins) de Dataverse", items: [
    ["Etapas de la canalización de eventos", "PreValidation (antes de la transacción, ideal para cancelar), PreOperation (en transacción, para modificar el Target), MainOperation (interna) y PostOperation (en transacción, admite modo asíncrono).", "plg/2-demonstrate-event-execution-pipeline-stages"],
    ["Contexto de ejecución", "La clase implementa IPlugin y resuelve el contexto desde serviceProvider en Execute. Debe ser sin estado. Depth ayuda a evitar bucles.", "plg/3-develop-plug-in-execution-context"],
    ["Implementar lógica de negocio", "Lanza InvalidPluginExecutionException con un mensaje útil y registra con ITracingService.", "plg/4-implement-business-logic-images-service"],
    ["Imágenes previas y posteriores", "Pre-image: valores antes de la operación (no existe en Create). Post-image: valores después (no existe en Delete). Sirven para detectar transiciones de estado.", "plg/4-implement-business-logic-images-service"],
    ["Servicio de organización en complementos", "IOrganizationService lee y escribe otras filas dentro de la misma transacción.", "plg/4-implement-business-logic-images-service"],
    ["Optimizar el rendimiento", "Límite de 2 minutos para toda la operación; procura que cada complemento tarde menos de 2 segundos. Usa atributos de filtrado, ColumnSet acotado y modo asíncrono si el resultado no urge.", "hrd/2-optimize-plug-in-performance"],
    ["Mensajes de API personalizada", "Define enlace (global, entidad o colección), función (GET, sin efectos) o acción (POST), parámetros y el tipo de paso de procesamiento permitido.", "hrd/3-configure-custom-api-plug-in"],
    ["Registrar con Plug-in Registration Tool", "Sube el ensamblado y configura cada paso: mensaje, tabla, etapa, modo, orden, atributos de filtrado e imágenes.", "plg/5-register-plug-in-components-registration-tool"],
    ["Complemento que implementa una API personalizada", "Lee InputParameters y escribe OutputParameters según los nombres del contrato.", "hrd/3-configure-custom-api-plug-in"],
    ["Eventos de negocio de Dataverse", "Catalogas una API personalizada como evento (intención clara, alcance estrecho, carga ligera). Para un evento puro: sin complemento principal y paso permitido solo asíncrono.", "hrd/4-configure-business-events"],
    ["Identidad administrada en complementos", "Credenciales de identidad federada sustituyen al secreto almacenado. Autenticar (demostrar quién es) y autorizar (dar acceso al recurso de Azure) son pasos separados.", "hrd/5-configure-managed-identity"]
  ]},
  { name: "API de la plataforma", items: [
    ["Web API de Dataverse", "REST y OData para cualquier cliente HTTP: consultas, escritura y lotes ($batch).", "api/2-perform-operations-web-api"],
    ["Servicio de organización", "SDK para .NET: modelo de solicitud y respuesta con tipos, a través de ServiceClient.", "api/3-perform-operations-organization-service"],
    ["Reintentos ante límites de la API", "Los límites de protección del servicio devuelven 429 o un OrganizationServiceFault. Espera exactamente Retry-After.", "api/4-implement-api-limit-retry-policies"],
    ["Rendimiento, concurrencia, transacciones y masivo", "Concurrencia optimista (If-Match o IfRowVersionMatches) para evitar sobrescrituras. Change sets para todo o nada. CreateMultiple y UpdateMultiple para volumen. En tablas elásticas un change set no es atómico.", "dia/2-optimize-performance-concurrency"],
    ["Autenticación OAuth", "Token de Microsoft Entra ID en cada llamada. 401 apunta a la capa de token; 403 o falta de usuario de aplicación apunta a Dataverse.", "dia/3-implement-troubleshoot-oauth-authentication"],
    ["Lógica asíncrona y operaciones en segundo plano", "Paso asíncrono: reacciona a algo que ya pasó. Operación en segundo plano (preliminar): trabajo bajo demanda que el cliente sigue hasta que termina.", "dia/4-perform-asynchronous-logic-background-operations"],
    ["SDK de Dataverse para .NET y Python", "El SDK de Python integra con pandas. El comportamiento de la plataforma y la limitación de solicitudes son los mismos.", "api/5-perform-operations-dataverse-sdks"]
  ]},
  { name: "Azure Functions", items: [
    ["Procesos de larga duración", "Responde de inmediato y deja que el cliente consulte el estado. Durable Functions coordina pasos y fan-out/fan-in con puntos de control.", "fun/2-process-long-running-operations"],
    ["Desencadenadores programados y por eventos", "Timer para conciliaciones (runOnStartup desactivado en producción). Webhook o Service Bus para reaccionar a eventos de Dataverse.", "fun/3-implement-scheduled-event-driven-triggers"],
    ["Autenticación con identidad administrada", "Identidad administrada, usuario de aplicación en Dataverse y rol personalizado limitado a las tablas que usa. Sin secretos que rotar.", "fun/4-authenticate-managed-identities"]
  ]},
  { name: "Flujos de nube y de Copilot Studio", items: [
    ["Expresiones complejas", "Funciones como coalesce(), and() y or() validan y transforman datos de entrada antes de usarlos.", "flo/2-implement-expressions-error-handling"],
    ["Control de flujo y errores", "Condition, Switch y Scope organizan. El patrón Try/Catch se arma con ámbitos y la opción Run after.", "flo/2-implement-expressions-error-handling"],
    ["Filtros de desencadenador y reintentos", "Condiciones de desencadenador y filtro por columnas evitan ejecuciones innecesarias. El intervalo exponencial da respiro a un servicio con problemas.", "flo/3-configure-trigger-retry-policies"],
    ["Flujos secundarios reutilizables", "Se invocan con Run a Child Flow y entradas y salidas definidas. Deben estar en una solución para poder elegirlos.", "flo/4-develop-reusable-child-flows"],
    ["Entidades de servicio en el conector de Dataverse", "Un usuario de aplicación da al flujo una identidad que no depende de la cuenta, el rol ni la licencia de una persona.", "flo/5-implement-entra-service-principals"]
  ]},
  { name: "Agentes de Microsoft Foundry con código", items: [
    ["Servidores MCP de Power Platform", "El servidor MCP de Dataverse da acceso estándar y limitado por permisos, sin escribir integración por cada origen.", "agt/2-integrate-code-first-agents-power-platform-data"],
    ["Conectar con agentes de Copilot Studio", "La conexión del Microsoft 365 Agents SDK (preliminar) lo agrega como agente secundario. A2A es para agentes que ya hablan ese protocolo.", "agt/3-connect-custom-copilot-studio-agents"],
    ["Work IQ", "Capa de inteligencia gobernada con facturación por uso. Conviene cuando el agente razona sobre Dataverse y datos de Microsoft 365 a la vez.", "agt/2-integrate-code-first-agents-power-platform-data"],
    ["Biblioteca cliente de Copilot Studio", "Parte del Microsoft 365 Agents SDK. Es la vía admitida para que el código de una aplicación consuma un agente directamente.", "agt/3-connect-custom-copilot-studio-agents"]
  ]}
]},
{ id: 4, name: "Desarrollar integraciones", weight: "10–15%", groups: [
  { name: "Publicar y consumir eventos", items: [
    ["Publicar con IServiceEndpointNotificationService", "Desde código de complemento: permite una condición y publicar solo cuando se cumple una regla.", "evt/2-publish-event-notification-service"],
    ["Publicar con Plug-in Registration Tool", "Sin código: un paso sobre un punto de conexión que publica en cada ocurrencia del mensaje y tabla.", "evt/3-publish-event-plugin-registration-tool"],
    ["Registrar webhooks, Service Bus y Event Hubs", "Webhook: puertos 80 o 443, síncrono o asíncrono. Service Bus: SAS, solo asíncrono y con payload de más de 192 KB se recortan propiedades del contexto.", "evt/4-register-service-endpoints"],
    ["Recomendar cómo escuchar eventos", "Respuesta directa: webhook. Cola duradera con un consumidor: Service Bus. Flujo de alto volumen con varios consumidores: Event Hubs.", "evt/5-recommend-listening-options"]
  ]},
  { name: "Sincronización de datos", items: [
    ["Seguimiento de cambios", "Prefer: odata.track-changes o RetrieveEntityChangesRequest. Guarda el delta link o token. Vence según ExpireChangeTrackingInDays y habilitarlo en una tabla es permanente.", "syn/2-perform-data-synchronization-change-tracking"],
    ["Claves alternativas", "Identifican filas con un valor de negocio, simple o compuesto, sin buscar antes el GUID. Se usan en la URL o con KeyAttributes.", "syn/3-develop-code-alternate-keys"],
    ["UpsertRequest", "Crea o actualiza en una llamada. RecordCreated indica qué pasó. En Web API, If-Match: * solo actualiza e If-None-Match: * solo crea.", "syn/4-synchronize-data-upsert-request-message"]
  ]},
  { name: "Conectores personalizados", items: [
    ["Autenticación del conector", "Sin autenticación, básica, clave de API u OAuth 2.0 con Entra ID, según cómo verifica el backend. Renueva los secretos de cliente.", "con/3-implement-authentication-custom-connectors"],
    ["Plantillas de directivas", "Transforman, enrutan o limitan en tiempo de ejecución, sin código. Pueden usar @environmentVariables(\"nombre\") (preliminar).", "con/4-modify-connector-behavior-runtime"],
    ["Importar definiciones de API", "Desde OpenAPI 2.0, una colección exportada o un servicio de Azure. GitHub tiene conectores de ejemplo.", "con/2-create-custom-connector-existing-api-definition"],
    ["Conector para un servicio de Azure", "Se puede crear directamente desde el servicio de Azure cuando expone su definición.", "con/2-create-custom-connector-existing-api-definition"],
    ["Azure Function detrás de un conector", "Para transformaciones pesadas o reutilizables que no caben en el código en línea.", "con/5-transform-data-azure-function-custom-code"],
    ["Extender la definición OpenAPI", "x-ms-visibility (important, advanced, internal), x-ms-summary, x-ms-dynamic-values y x-ms-dynamic-schema cambian la experiencia al diseñar.", "con/4-modify-connector-behavior-runtime"],
    ["Código personalizado para transformar datos", "Un solo script por conector, menos de 1 MB, termina en 2 minutos y usa solo los espacios de nombres admitidos de .NET Standard 2.0.", "con/5-transform-data-azure-function-custom-code"]
  ]}
]}
];
