import click
from click.testing import CliRunner
def make(**kw):
    @click.command()
    @click.argument("p", type=click.Path(**kw))
    def cli(p): click.echo("OK " + p)
    return cli
def run(cli, arg): return CliRunner().invoke(cli, [arg])
def test_allowed():
    c = make(suffixes=(".json",".yaml"))
    assert run(c, "a.json").exit_code == 0
    assert run(c, "b.yaml").exit_code == 0
def test_case_insensitive():
    assert run(make(suffixes=(".json",)), "A.JSON").exit_code == 0
def test_rejected():
    r = run(make(suffixes=(".json",".yaml")), "a.txt")
    assert r.exit_code == 2
    assert ".json" in r.output and ".yaml" in r.output
def test_dir_not_checked(tmp_path):
    d = tmp_path / "folder"; d.mkdir()
    assert run(make(suffixes=(".json",)), str(d)).exit_code == 0
def test_dash():
    assert run(make(suffixes=(".json",), allow_dash=True), "-").exit_code == 0
def test_default_none():
    assert run(make(), "anything.xyz").exit_code == 0
