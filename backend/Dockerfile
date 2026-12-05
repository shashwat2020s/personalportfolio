# Build stage: compile the Spring Boot jar with Maven + Java 21
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B package -DskipTests

# Run stage: small JRE image
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/portfolio-1.0.0.jar app.jar
# Render's free instance has 512 MB RAM: keep the JVM inside it.
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75 -XX:+UseSerialGC -Xss512k"
EXPOSE 8081
CMD ["java", "-jar", "app.jar"]
