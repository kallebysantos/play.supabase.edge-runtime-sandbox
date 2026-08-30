FROM ghcr.io/supabase/edge-runtime:v1.74.3

WORKDIR /sandbox

COPY ./main ./main
COPY ./types ./types
COPY ./deno.jsonc ./deno.jsonc

RUN mkdir -p ./eszips
RUN edge-runtime bundle --entrypoint ./main/index.ts --output ./eszips/main.eszip

# workers-infra default maps to PORT=8080, defining on Dockerfile as fallback
ARG PORT=8080
ENV PORT=${PORT}

EXPOSE ${PORT}

COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT [ "/entrypoint.sh" ]
