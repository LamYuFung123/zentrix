// Passenger's Application Manager UI defaults new apps to app.js as the
// startup file, and (as of writing) its save form is broken for this
// account — see the "python" parameter validation error — so the actual
// server.js setting never persists. This shim just runs the real entry
// point, sidestepping the broken form entirely.
import "./server.js";
