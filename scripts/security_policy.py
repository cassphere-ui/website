"""Shared browser policy used by local preview and deployment examples."""

CSP = "default-src 'none'; script-src 'self'; script-src-attr 'none'; style-src 'self'; style-src-attr 'none'; img-src 'self'; font-src 'self'; connect-src 'none'; frame-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'"
HEADER_CSP = CSP + "; frame-ancestors 'none'"
