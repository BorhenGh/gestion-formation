package com.sesame.gestionformation.handlers;

import com.sesame.gestionformation.exception.EntityNotFoundException;
import com.sesame.gestionformation.exception.InvalidEntityException;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import org.webjars.NotFoundException;

import java.util.ArrayList;

/**
 * Traduit les exceptions métier en réponses HTTP : 404 pour une entité introuvable,
 * 400 pour une entité ou une demande invalide. Le corps est toujours un {@link ErrorDto}.
 */
@RestControllerAdvice
public class RestExceptionHandler  extends ResponseEntityExceptionHandler {
    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<ErrorDto> handleEntityNotFound(EntityNotFoundException exception, WebRequest webRequest){
        final HttpStatus notFound=HttpStatus.NOT_FOUND;
        final ErrorDto errorDto= ErrorDto.builder()
                .code(exception.getErrorCodes())
                .httpcode(notFound.value())
                .message(exception.getMessage())
                .errors(new ArrayList<>())
                .build();
        return new ResponseEntity<>(errorDto,notFound);
    }

    @ExceptionHandler(InvalidEntityException.class)
    public ResponseEntity<ErrorDto> handleInvalidEntity(InvalidEntityException exception, WebRequest webRequest){
        final HttpStatus badrequest=HttpStatus.BAD_REQUEST;
        final ErrorDto errorDto= ErrorDto.builder()
                .code(exception.getErrorCodes())
                .httpcode(badrequest.value())
                .message(exception.getMessage())
                .errors(exception.getErrors() != null ? exception.getErrors() : new ArrayList<>())
                .build();
        return new ResponseEntity<>(errorDto,badrequest);
    }

    /** Exception « introuvable » encore levée par quelques services et contrôleurs. */
    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<ErrorDto> handleNotFound(NotFoundException exception, WebRequest webRequest){
        final HttpStatus notFound=HttpStatus.NOT_FOUND;
        final ErrorDto errorDto= ErrorDto.builder()
                .httpcode(notFound.value())
                .message(exception.getMessage())
                .errors(new ArrayList<>())
                .build();
        return new ResponseEntity<>(errorDto,notFound);
    }
}
