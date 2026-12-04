# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Click (Pallets) — a Python CLI toolkit. Package lives in `src/click/`, built with flit; requires Python >= 3.11. Dependencies are managed with `uv` (`uv.lock` is committed; the `uv-lock` pre-commit hook keeps it in sync).

## Commands

- Run tests: `uv run pytest` (stress tests are deselected by default via `-m 'not stress'`)
- Single test: `uv run pytest tests/test_options.py::test_name` (or `-k expr`)
- Stress tests: `uv run pytest -m stress --override-ini=addopts=`
- Full matrix via tox (uses tox-uv): `uv run tox` ; one env: `uv run tox -e py3.13`, `-e typing`, `-e style`, `-e docs`, `-e random` (pytest-randomly + xdist, detects test pollution)
- Lint/format: `uv run ruff check` and `uv run ruff format` (or `uv run pre-commit run --all-files`; hooks also include codespell)
- Type check: `uv run mypy` (strict, covers `src` and `tests/typing`) and `uv run pyright --ignoreexternal --verifytypes click`

Pytest runs with `filterwarnings = error`, so any new warning fails tests; tests expecting a warning must use `pytest.warns`/`pytest.deprecated_call`.

## Conventions

- Ruff: isort with force-single-line imports; `typing` is imported as `t` (`import typing as t`).
- Every user-visible change needs an entry in `CHANGES.md` under the top unreleased version, referencing `{pr}`/`{issue}` roles (MyST syntax). Docs are in `docs/` (Sphinx + MyST) and use `{versionadded}`/`{versionchanged}` directives.
- Public typing is tested in `tests/typing/` (files checked by mypy/pyright, not pytest).
- Deprecations follow a pattern: warn now, remove in the next major (Click 9.0); see `tests/test_deprecations.py`.

## Architecture

The core is `src/click/core.py` (~4000 lines) containing the main object model:

- `Context` — per-invocation state (parent chain, resolved params, `obj`, default map, `ParameterSource` tracking). Created by `Command.make_context` and nested for subcommands.
- `Command` → `Group` (→ `CommandCollection`) — a command parses args via `make_parser` / `parse_args`, then `invoke`s its callback; groups dispatch to subcommands, with `chain=True` supporting multi-command pipelines. `_BaseCommand`/`_MultiCommand` are compat shims for old class names.
- `Parameter` → `Option` / `Argument` — handle value resolution in order: command line → envvar → default map → default, then type conversion (`types.py`), callbacks, and prompting.

Supporting modules:

- `parser.py` — low-level option/argument parser (derived from optparse); `Parameter`s register themselves with it.
- `types.py` — `ParamType` hierarchy (`INT`, `Choice`, `Path`, `File`, `DateTime`, ...) and `convert_type` inference from defaults/annotations.
- `decorators.py` — `@command`, `@group`, `@option`, `@argument`, `@pass_context`, plus prebuilt `version_option`, `help_option`, `confirmation_option`, `password_option`. These construct the classes in `core.py`.
- `exceptions.py` — `ClickException` family (`UsageError`, `BadParameter`, `Abort`, `Exit`...) rendered by `Command.main`.
- `formatting.py` / `_textwrap.py` — `HelpFormatter` for help/usage output.
- `termui.py` (+ `_termui_impl.py`) — prompts, `echo`-style UI, progress bars, pager, editor, `getchar`. `utils.py` — `echo`, lazy/atomic files, `get_app_dir`, etc.
- `_compat.py` / `_winconsole.py` — stream/encoding handling and Windows console support (important when changing `echo` or stream behavior).
- `shell_completion.py` — bash/zsh/fish completion script generation and `CompletionItem` logic, driven by `_<PROG>_COMPLETE` env var.
- `testing.py` — `CliRunner` and `Result`, which swap `sys.stdin/stdout/stderr` for isolated invocation; used heavily by the test suite.
- `globals.py` — thread-local context stack backing `get_current_context`.

`click/__init__.py` re-exports the public API; `__getattr__` in `core.py` handles deprecated names. `tests/test_imports.py` guards import-time behavior.
