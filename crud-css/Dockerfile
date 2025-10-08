# Usar una imagen pequeña y estable
FROM nginx:alpine

# Elimina la configuración por defecto (opcional)
RUN rm /etc/nginx/conf.d/default.conf

# Copia tu configuración personalizada de nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia los archivos estáticos de la app al directorio de Nginx
COPY . /usr/share/nginx/html

# Exponer puerto (documental, no obligatorio para el container)
EXPOSE 80

# Arranque por defecto (ya especificado en la imagen base)
CMD ["nginx", "-g", "daemon off;"]
