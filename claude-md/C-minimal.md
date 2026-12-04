# Click: notes for agents

- Run tests with `.venv/Scripts/python -m pytest -q` (Windows venv; the global python has no deps).
- Warnings are errors in tests (`filterwarnings = error`); fix them, don't silence them.
- Every user-visible change gets a bullet in CHANGES.md under "Version 8.6.0 / Unreleased".
- New public API: add `.. versionadded:: 8.6.0` to its docstring. Changed behavior: `.. versionchanged:: 8.6.0`.
- Add tests in the matching `tests/test_*.py` file for every change.
- New types are exported from `src/click/__init__.py`, sorted alphabetically.
- Don't touch `uv.lock`, `docs/_build/` or `.venv/`.
