import uvicorn

if __package__:
    from .server import app
else:
    from server import app


def main():
    """implements:REQ-BS-Deb-001"""
    uvicorn.run(app, host="127.0.0.1", port=8000)


if __name__ == "__main__":
    main()