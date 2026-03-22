from fastapi import Request
from fastapi.responses import JSONResponse


class ExternalAPIError(Exception):
    def __init__(self, message: str, status_code: int = 502) -> None:
        self.message = message
        self.status_code = status_code
        super().__init__(message)


class InvalidRequestError(Exception):
    def __init__(self, message: str, status_code: int = 400) -> None:
        self.message = message
        self.status_code = status_code
        super().__init__(message)


async def external_api_exception_handler(_: Request, exc: ExternalAPIError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "type": "external_api_error",
                "message": exc.message,
            }
        },
    )


async def invalid_request_exception_handler(_: Request, exc: InvalidRequestError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": {
                "type": "invalid_request",
                "message": exc.message,
            }
        },
    )


async def generic_exception_handler(_: Request, exc: Exception) -> JSONResponse:
    return JSONResponse(
        status_code=500,
        content={
            "error": {
                "type": "internal_server_error",
                "message": str(exc),
            }
        },
    )
