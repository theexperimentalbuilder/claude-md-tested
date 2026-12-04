import datetime as dt, pytest, click
from click.testing import CliRunner
def T():
    D = click.Duration
    return D() if isinstance(D, type) else D
def cli():
    @click.command()
    @click.option("--d", type=T())
    def c(d): click.echo(repr(d.total_seconds()))
    return c
@pytest.mark.parametrize("s,secs",[("90s",90),("15m",900),("1h30m",5400),("2d",172800),("1d2h3m4s",93784),("45",45)])
def test_ok(s,secs):
    r = CliRunner().invoke(cli(), ["--d", s])
    assert r.exit_code == 0, r.output
    assert float(r.output) == secs
def test_passthrough():
    v = dt.timedelta(minutes=3)
    assert T().convert(v, None, None) == v
@pytest.mark.parametrize("bad",["abc","5x",""])
def test_bad(bad):
    r = CliRunner().invoke(cli(), ["--d", bad])
    assert r.exit_code == 2
