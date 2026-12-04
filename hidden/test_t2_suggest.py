import click
from click.testing import CliRunner
@click.command()
@click.option("--color", type=click.Choice(["red","green","blue"]))
def cli(color): click.echo(color)
def test_suggest():
    r = CliRunner().invoke(cli, ["--color","bleu"])
    assert r.exit_code == 2
    assert "Did you mean 'blue'?" in r.output
    assert "'bleu' is not one of 'red', 'green', 'blue'." in r.output
def test_no_match_unchanged():
    r = CliRunner().invoke(cli, ["--color","zzzzzz"])
    assert r.exit_code == 2
    assert "Did you mean" not in r.output
    assert "Invalid value for '--color': 'zzzzzz' is not one of 'red', 'green', 'blue'." in r.output
def test_valid_ok():
    r = CliRunner().invoke(cli, ["--color","green"])
    assert r.exit_code == 0 and r.output == "green\n"
