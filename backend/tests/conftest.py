import os
import tempfile
from pathlib import Path


def _setup():
    tmp = Path(tempfile.mkdtemp(prefix="to-test-"))
    os.environ["TO_DB"] = str(tmp / "test.db")


_setup()
