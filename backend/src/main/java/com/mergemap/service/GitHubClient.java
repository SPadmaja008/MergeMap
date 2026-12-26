package com.mergemap.service;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mergemap.exception.ApiException;
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
@Component public class GitHubClient {
 private final HttpClient client=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build(); private final ObjectMapper mapper=new ObjectMapper();
 public JsonNode get(String path){try{HttpRequest req=HttpRequest.newBuilder(URI.create("https://api.github.com"+path)).timeout(Duration.ofSeconds(25)).header("Accept","application/vnd.github+json").header("X-GitHub-Api-Version","2022-11-28").header("User-Agent","MergeMap-local-dashboard").GET().build(); HttpResponse<String> res=client.send(req,HttpResponse.BodyHandlers.ofString()); if(res.statusCode()==404) throw new ApiException("GitHub user or resource was not found.",HttpStatus.NOT_FOUND); if(res.statusCode()==403 || res.statusCode()==429) throw new ApiException("GitHub API rate limit reached. Wait a little and try again.",HttpStatus.TOO_MANY_REQUESTS); if(res.statusCode()<200||res.statusCode()>=300) throw new ApiException("GitHub API returned status "+res.statusCode()+".",HttpStatus.BAD_GATEWAY); return mapper.readTree(res.body());}catch(ApiException e){throw e;}catch(Exception e){throw new ApiException("Could not reach GitHub. Check your connection and try again.",HttpStatus.BAD_GATEWAY);}}
}
