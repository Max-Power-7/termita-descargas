# Termita · Descargas

Terminal para Windows 11, liviana y portátil: pestañas, vista partida, paneles que se arrastran y acoplan como en VS Code, y un panel lateral con los agentes de IA, los puertos y los procesos de la PC. Un solo `termita.exe` de unos 4 MB, sin instalador ni dependencias.

**Página de Termita:** https://max-power-7.github.io/termita-descargas/

**Descarga directa de la última versión:** https://github.com/Max-Power-7/termita-descargas/releases/latest/download/termita.exe

![Dos paneles de PowerShell en Termita](capturas/termita-2.webp)

Este repositorio solo contiene las descargas (en [Releases](https://github.com/Max-Power-7/termita-descargas/releases)) y la página publicada (carpeta `docs/`, que se genera desde otro repositorio); el código se mantiene en otro repositorio.

## Qué hace

- **Liviana:** unos 21 MB de memoria con tres shells y los paneles abiertos. Dibuja por software, sin GPU ni navegador, y solo repinta las filas que cambian.
- **Pestañas y vista partida:** cada pestaña se divide a la derecha o hacia abajo; las pestañas se arrastran para reordenarlas, acoplarlas a otro panel o sacarlas a una ventana nueva, sin reiniciar nada.
- **Vuelve como la dejaste:** al abrirla restaura la ventana, las pestañas, las divisiones, cada shell en su carpeta y los agentes retomando su conversación.
- **Búsqueda con `Ctrl+F`:** en la pantalla y en todo el historial del panel, sin distinguir mayúsculas ni tildes.
- **Pestañas a mano:** `Ctrl+1…9` va a una, `Ctrl+Mayús+T` reabre la que cerraste, `F2` le pone nombre y `Ctrl+Mayús+Z` agranda un panel.
- **Cuida lo que escribes:** pregunta antes de una tecla que borraría un texto largo sin enviar.
- **Panel lateral:** qué agente de IA corre en cada sesión y si trabaja o espera; los servidores locales con su puerto (abrir, copiar o detener), y los procesos que más consumen.
- **Se abre desde el editor:** `termita --integrar-editores` la deja como terminal externa de VS Code, Cursor y afines, y como tarea de Zed.
- **A tu gusto:** 25 temas, fondo translúcido, fuentes, cursor y atajos configurables desde Ajustes, y paleta de comandos (`Ctrl+Mayús+P`).
- **Se actualiza desde la ventana:** avisa cuando hay una versión nueva, la baja, comprueba su huella y la usa al reiniciar. Se puede apagar en Ajustes.
- **Terminal completa sobre ConPTY:** PowerShell, cmd, Git Bash y cualquier programa de consola de Windows, con color de 24 bits y mouse en las TUI.

![La paleta de comandos de Termita](capturas/termita-3.webp)

## Cómo usarla

1. Descarga `termita.exe`. Es un único archivo para Windows de 64 bits (pensada para Windows 11; funciona desde Windows 10 1809): no se instala.
2. Ábrelo. Como no está firmado, Windows puede mostrar el aviso azul «Windows protegió su PC»: pulsa «Más información» y luego «Ejecutar de todas formas».
3. `termita --acceso-directo` crea un acceso directo en el Escritorio (`termita --acceso-directo inicio`, en el menú Inicio). Conviene dejar antes el `.exe` en su carpeta definitiva. Los ajustes se guardan en `%APPDATA%\termita\config.toml`.
4. Cada versión indica en sus notas la huella SHA-256 del archivo, para comprobar que no se modificó.

## Créditos

Idea y desarrollo: **[Jean Paul Luna Flores](https://portafolio-jean-paul.onrender.com/)**. Hecha en Rust con ayuda de Claude Code. Inspirada en MidTerm, la terminal de Midudev.
