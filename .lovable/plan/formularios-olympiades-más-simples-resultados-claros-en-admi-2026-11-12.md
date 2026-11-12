# Formularios Olympiades: más simples + resultados claros en Admin

Los enlaces no cambian: `/formulaires/benevoles` y `/formulaires/capitaines` (y sus alias actuales) siguen funcionando.

## 1. Formulario "Inscription d'équipe" (enlace /formulaires/capitaines)
- Título nuevo: **« Inscris ton équipe — Olympiades 2A »**. Frase corta: « Un seul formulaire par classe. Le capitaine remplit pour toute l'équipe. »
- La página abre directo en el formulario: se quitan el botón « Copier le lien » y el enlace de vuelta arriba (queda solo un enlace discreto abajo).
- Pasos en orden, uno debajo del otro, con etiquetas grandes y un ejemplo en cada campo:
  1. Ta classe (botones grandes: MP, PSI, ECG2, BL2, STS2 — no un menú desplegable)
  2. Le capitaine : nom + téléphone
  3. Les joueurs par épreuve (Volley, Foot, Basket, Tir à la corde, Grand Relais): un campo por épreuve, "un nom par ligne", recordatorio « minimum 2 filles ».
- Un solo botón grande abajo: « Inscrire mon équipe ». Errores en el campo que falta, no solo en una notificación.
- Pantalla final: « Équipe [classe] inscrite ! » con un resumen de lo enviado.

## 2. Formulario "Bénévoles" (enlace /formulaires/benevoles)
- Misma estructura: abre directo en el formulario, sin botones arriba.
- Campos: Prénom, Nom, Classe, Téléphone, puis « Ton poste préféré » y « 2e choix » como botones grandes, créneau como botones, remarques opcional.
- Botón único « Je m'inscris ». Pantalla final con la hora del briefing.

## 3. Admin → Formulaires
- Mostrar **siempre** las dos pestañas, aunque estén vacías: « Équipes inscrites (n) » y « Bénévoles (n) ». Hoy la de capitanes no aparece porque solo se listan formularios que ya tienen respuestas.
- Columnas con nombres claros en francés (Classe, Capitaine, Téléphone, Volley, Foot…), los saltos de línea de los jugadores se ven como lista.
- En equipos: una fila por clase, y un indicador de las clases que aún no se inscribieron.
- CSV y Excel para cada formulario, como ahora. Los formularios futuros siguen apareciendo solos.

## 4. Coherencia
- En Événements → pestaña Olympiades, la pestaña « Capitaines 2A » pasa a llamarse « Inscription équipes » y su botón lleva al mismo enlace.
- Comprobar en la base de datos (conector) cuántas respuestas de equipos y voluntarios hay de verdad, y que un envío sin sesión se guarda bien (la causa de que solo haya 1 respuesta de voluntarios aún no está confirmada: se investiga primero).

## Detalles técnicos
- `src/routes/formulaires.$slug.tsx`: reescribir las dos ramas del formulario, mismos `form_id` (`olympiades-2a-capitaines`, `olympiades-2a-benevoles`) y mismas claves de `answers` para no romper datos ni la exportación de OlympiadesAdmin.
- `FormsAdmin.tsx`: lista fija de formularios conocidos + los que aparezcan en `form_submissions`; añadir etiquetas de columnas de capitanes; `whitespace-pre-line`.
- Verificar con Playwright (390px y 1280px) los dos enlaces, enviar una respuesta de prueba en cada uno, comprobarla en la base y borrarla; tests existentes.
