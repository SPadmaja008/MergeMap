package com.mergemap.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.mergemap.service.GitHubService;
import java.util.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/contributors")
public class ContributorController {
    private final GitHubService service;

    public ContributorController(GitHubService service) {
        this.service = service;
    }

    @GetMapping("/{username}")
    public JsonNode profile(@PathVariable String username) {
        return service.profile(username);
    }

    @GetMapping("/{username}/pull-requests")
    public Map<String, Object> prs(@PathVariable String username) {
        List<Map<String, Object>> items = service.prs(username);
        return Map.of("items", items, "count", items.size(), "limit", 1000);
    }

    @GetMapping("/{username}/repositories")
    public List<Map<String, Object>> repos(@PathVariable String username) {
        return service.repos(username);
    }

    @GetMapping("/{username}/activity")
    public List<Map<String, Object>> activity(@PathVariable String username) {
        return service.activity(username);
    }

    @GetMapping("/{username}/analytics")
    public Map<String, Object> analytics(@PathVariable String username) {
        return service.analytics(username);
    }

    @GetMapping("/{username}/bottlenecks")
    public List<Map<String, Object>> bottlenecks(@PathVariable String username) {
        return service.bottlenecks(username);
    }
}
