---
alwaysApply: true
---
---
description:
globs:
alwaysApply: true
---
# Rules and Best Practices for Java Spring Boot Application

## 1. **Create Spring Boot Project**
- Install **Spring Boot CLI** using SDKMAN or manually (`sdk install springboot`).
- Use **Spring Initializr** (`https://start.spring.io/`) to generate a new Spring Boot project with required dependencies.
- Use `mvn spring-boot:run` or `./gradlew bootRun` to start the application.
- Ensure you include necessary dependencies like:
  - `spring-boot-starter-web`
  - `spring-boot-starter-data-jpa`
  - `spring-boot-starter-validation`
  - `spring-boot-starter-test`
  - `spring-boot-starter-logging`
  - `springdoc-openapi-ui` (for Swagger)
  - `postgresql` driver

## 2. **Project Structure**
- Follow the standard **Spring Boot project structure** (`src/main/java`, `src/main/resources`).
- Organize packages into the following structure:

com.company.erp/
├── config/ # Configuration classes
├── controller/ # REST controllers  
├── service/ # Service layer
│   ├── interfaces/ # Service interfaces
│   └── impl/ # Service implementations
├── repository/ # Data access layer
├── entity/ # JPA entities
├── dto/ # Data transfer objects
├── exception/ # Custom exceptions
└── util/ # Utility classes

- Add a `test` package mirroring the main package structure for JUnit tests.
- Place configuration files in `src/main/resources`.

## 3. **Configuration Management**
- Use  `application.properties` files for configuration.
- Add **environment profiles** (`application-dev.yml`, `application-prod.yml`) to handle environment-specific configurations.
- Externalize credentials and sensitive data using **environment variables** or **Spring Cloud Config**.
- Use `@ConfigurationProperties` and `@Value` annotations for property binding.

## 4. **Dependency Management**
- Use **Spring Boot Starter dependencies** for standardized functionality.
- Include only essential dependencies to reduce bloat.
- Use the **Spring Boot Maven Plugin** or **Gradle Plugin** for streamlined builds.

## 5. **Controller Layer**
- Use `@RestController` for REST APIs.
- Map routes using `@RequestMapping`, `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping`.
- Validate input using `@Valid` with `BindingResult`.
- Return **ResponseEntity<>** objects with appropriate HTTP status codes.
- Log API access and results with **SLF4J loggers**.

## 6. **Service Layer**
- Use `@Service` for business logic in `service/impl` package.
- Create interfaces in `service/interfaces` package for all service implementations.
- Keep methods small and focused (Single Responsibility Principle).
- Add `@Transactional` to methods that change database state.
- Include **logger statements** at the start/end of public methods and on error.
- Implement proper exception handling and throw custom exceptions from `exception` package.
- Use DTOs from `dto` package for API requests/responses.
- Use mapper classes for entity-DTO conversion.
- Validate input using Bean Validation annotations.

## 7. **Repository Layer**
- Use `@Repository` and extend **JpaRepository** or **CrudRepository**.
- Define custom queries with `@Query` when required.
- Use pagination (`Pageable`) for large datasets.

## 8. **DTO & Model Layer**
- Use DTOs to represent request/response payloads in APIs.
- Avoid exposing JPA entity directly to external layers.
- Map between DTOs and entities using **MapStruct** or **ModelMapper**.
- Validate DTOs using annotations like `@NotNull`, `@Email`, `@Size`.


## 10. **Logging & Monitoring**
- Use **SLF4J + Logback** (`@Slf4j`) for logging.
- Log key operations, parameters, and error traces.
- Store logs in daily rotating files with 30 days retention (e.g., `logs/app-%d{yyyy-MM-dd}.log`).
- Mask sensitive data in logs.

## 11. **Error Handling & Exception Management**
- Implement a **Global Exception Handler** using `@ControllerAdvice` and `@ExceptionHandler`.
- Handle:
  - `NullPointerException`
  - `EntityNotFoundException`
  - `MethodArgumentNotValidException`
  - `DataIntegrityViolationException`
  - Custom domain exceptions
- Return **consistent error response** format with message, code, timestamp, and details.
- Add test coverage for all exception cases.

## 12. **Testing Best Practices**
- Use **JUnit 5** and **Mockito** for unit tests.
- Use `@WebMvcTest` for controller tests.
- Use `@DataJpaTest` for repository tests.
- Use `@SpringBootTest` for integration tests.
- Include test cases for:
  - Success and error paths
  - Null values
  - Validation failures
  - Constraint violations
  - Not found scenarios
- Mock external services and repositories where needed.
- Target at least **80% test coverage**.
- Generate **unit tests automatically** for new modules.

## 13. **Performance Optimization**
- Cache frequently accessed data using **Spring Cache** with **EhCache**, **Caffeine**, or **Redis**.
- Profile queries and use indexes on frequently queried columns.
- Use **connection pooling** via **HikariCP**.

## 14. **Database Best Practices**
- Use **Flyway** or **Liquibase** for DB migrations and versioning.
- Avoid hardcoded queries. Prefer JPQL or use **native queries** with caution.
- Avoid N+1 select issues using `@EntityGraph` or `fetch joins`.

## 16. **Containerization & Deployment**
- Write a Dockerfile with **multi-stage builds** to reduce image size.
- Use **Docker Compose** for local environment with Postgres.
<!-- - Deploy using **Kubernetes**, **AWS ECS**, or **Heroku**. -->
- Automate builds/deployments with **GitHub Actions**.

## 17. **Environment Management**
- Use profiles like `dev`, `staging`, `prod` in `application-{profile}.yml`.
- Access current profile with `@Profile` or `Environment`.
<!-- - Enable **dynamic config refresh** with **Spring Cloud Bus** and **Config Server**. -->

## 18. **API Documentation**
- Use **SpringDoc OpenAPI** (`springdoc-openapi-ui`) for Swagger integration.
- Annotate controller methods and models with `@Operation`, `@Parameter`, `@Schema`.
- Expose Swagger UI at `/swagger-ui.html`.
- Maintain up-to-date documentation with request/response examples.

## 19. **Code Quality & Standards**
- Follow **SOLID** and **DRY** principles.
- Use **Lombok** to reduce boilerplate (`@Getter`, `@Setter`, `@Builder`, `@Slf4j`). Ensure Lombok annotation processor is included in build configuration for CI/CD environments.
- Use **SonarQube** or **SpotBugs** for static analysis.
- Consistently format code with IDE plugins or tools like **Checkstyle**.

## 20. **Concurrency & Async Processing**
- Use `@Async` to execute methods in separate threads.
- Use **ExecutorService** or **Spring Task Scheduler** for scheduled tasks.
- Ensure thread safety when accessing shared resources.

## 21. **Versioning & Backward Compatibility**
- Prefix API versions in URIs (`/api/v1/employees`).
- Do not break existing endpoints in new versions.
- Use DTOs to evolve contracts independently of entities.

## 22. **Graceful Shutdown & Health Checks**
- Handle `SIGTERM` gracefully to cleanup connections/resources.
- Use **Spring Boot Actuator** for health (`/actuator/health`) and info endpoints.
- Register readiness/liveness probes for Kubernetes deployments.

## 23. **Extra Recommendations (New Additions)**
- ✅ Generate **JUnit test cases** automatically for all layers.
- ✅ Include **logger statements** in all controller, service, and exception layers.
- ✅ Implement **global exception handling for null values and edge cases**.
- ✅ Structure the project to easily support **Swagger, logging, exception handling, and test generation**.
- ✅ Configure multiple **environment profiles** and inject configurations using Spring's profile-based property loading.