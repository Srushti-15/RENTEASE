package com.example.Backend.security;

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
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/api/auth/register", "/api/auth/login", "/api/auth/admin/login", "/error").permitAll()
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/panels/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/panels/owner/**").hasRole("OWNER")
                        .requestMatchers("/api/panels/tenant/**").hasRole("TENANT")
                        .requestMatchers("/api/panels/public/**").hasRole("PUBLIC")
                        .requestMatchers(HttpMethod.POST, "/api/properties").hasRole("OWNER")
                        .requestMatchers(HttpMethod.GET, "/api/properties/owner").hasRole("OWNER")
                        .requestMatchers(HttpMethod.PUT, "/api/properties/*").hasRole("OWNER")
                        .requestMatchers(HttpMethod.PATCH, "/api/properties/*/availability").hasRole("OWNER")
                        .requestMatchers(HttpMethod.DELETE, "/api/properties/*").hasRole("OWNER")
                        .requestMatchers(HttpMethod.GET, "/api/properties").authenticated()
                        .requestMatchers("/api/wishlist/**").hasRole("TENANT")
                        .requestMatchers(HttpMethod.POST, "/api/rental-requests").hasRole("TENANT")
                        .requestMatchers(HttpMethod.GET, "/api/rental-requests/tenant").hasRole("TENANT")
                        .requestMatchers(HttpMethod.GET, "/api/rental-requests/owner").hasRole("OWNER")
                        .requestMatchers(HttpMethod.PATCH, "/api/rental-requests/*/status").hasRole("OWNER")
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:5173", "http://127.0.0.1:5173"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
