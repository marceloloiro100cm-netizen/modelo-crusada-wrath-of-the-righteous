"""Entrada de compatibilidade. Os mestres oficiais do Drive são somente leitura."""
from pathlib import Path
import subprocess

if __name__ == "__main__":
    subprocess.run(["node", str(Path(__file__).with_name("logo-exporta.js"))], check=True)
