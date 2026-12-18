package kr.co.miws.office.web;

import kr.co.miws.office.permission.MenuAuthInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    private final MenuAuthInterceptor menuAuthInterceptor;

    public WebMvcConfig(MenuAuthInterceptor menuAuthInterceptor) {
        this.menuAuthInterceptor = menuAuthInterceptor;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(menuAuthInterceptor).addPathPatterns("/api/**");
    }
}
