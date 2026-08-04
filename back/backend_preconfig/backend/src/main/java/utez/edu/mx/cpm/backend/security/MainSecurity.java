package utez.edu.mx.cpm.backend.security;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class MainSecurity {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final RestAuthenticationEntryPoint restAuthenticationEntryPoint;
    private final RestAccessDeniedHandler restAccessDeniedHandler;

    private final String[] WHITE_LIST = {
            "/version",
            "/changelog.json",
            "/Logo-utez.png"
    };

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain mainFilter(HttpSecurity http) {
        http.csrf(AbstractHttpConfigurer::disable).cors(Customizer.withDefaults())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(restAuthenticationEntryPoint)
                        .accessDeniedHandler(restAccessDeniedHandler))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/auth/**").permitAll()
                        .requestMatchers(WHITE_LIST).permitAll()
                        .requestMatchers(HttpMethod.DELETE, "/users/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/users/**", "/areas/**", "/activities/**", "/prendas/**")
                        .hasAnyRole("ADMIN", "SUB_ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/users/**", "/areas/**", "/activities/**", "/prendas/**")
                        .hasAnyRole("ADMIN", "SUB_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/areas/**", "/activities/**", "/prendas/**", "/clientes/**")
                        .hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/clientes/**").hasAnyRole("ADMIN", "SUB_ADMIN", "MANAGEMENT")
                        .requestMatchers(HttpMethod.PUT, "/clientes/**").hasAnyRole("ADMIN", "SUB_ADMIN", "MANAGEMENT")
                        // Gestor de Órdenes (preproduction): Pedidos/Kits/Ordenes son datos operativos
                        // propios del Gestor, no catálogo administrativo — a diferencia de /clientes,
                        // aquí MANAGEMENT también puede eliminar.
                        .requestMatchers(HttpMethod.GET, "/pedidos/**", "/kits/**", "/ordenes/**")
                        .hasAnyRole("ADMIN", "SUB_ADMIN", "MANAGEMENT")
                        .requestMatchers(HttpMethod.POST, "/pedidos/**", "/kits/**", "/ordenes/**")
                        .hasAnyRole("ADMIN", "SUB_ADMIN", "MANAGEMENT")
                        .requestMatchers(HttpMethod.PUT, "/pedidos/**", "/kits/**", "/ordenes/**")
                        .hasAnyRole("ADMIN", "SUB_ADMIN", "MANAGEMENT")
                        .requestMatchers(HttpMethod.DELETE, "/pedidos/**", "/kits/**", "/ordenes/**")
                        .hasAnyRole("ADMIN", "SUB_ADMIN", "MANAGEMENT")
                        // Adjuntos de Pedidos/Ordenes: mismos roles que pueden subirlos/borrarlos
                        // también para listarlos y descargarlos — no es lectura pública general.
                        .requestMatchers(HttpMethod.GET, "/pedidos/*/adjuntos/**", "/ordenes/*/adjuntos/**")
                        .hasAnyRole("ADMIN", "SUB_ADMIN", "MANAGEMENT")
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
