import pytest, click
@pytest.mark.parametrize("hexv,rgb",[("#ff8800",(255,136,0)),("#FF8800",(255,136,0)),("#f80",(255,136,0)),("#000",(0,0,0)),("#0a0B0c",(10,11,12))])
def test_fg(hexv,rgb):
    assert click.style("x", fg=hexv) == click.style("x", fg=rgb)
def test_bg():
    assert click.style("x", bg="#102030") == click.style("x", bg=(16,32,48))
@pytest.mark.parametrize("bad",["#12345","#gggggg","#","ff8800x"])
def test_bad(bad):
    with pytest.raises(ValueError):
        click.style("x", fg=bad)
def test_named_still_work():
    assert click.style("x", fg="red") == "\x1b[31mx\x1b[0m"
