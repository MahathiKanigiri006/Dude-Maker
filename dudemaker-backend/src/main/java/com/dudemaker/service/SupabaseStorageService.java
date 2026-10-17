
package com.dudemaker.service;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class SupabaseStorageService {

    @Value("${supabase.url}")
    private String supabaseUrl;

    @Value("${supabase.service-key}")
    private String serviceKey;

    @Value("${supabase.storage.profile-bucket}")
    private String profileBucket;

    @Value("${supabase.storage.cover-bucket}")
    private String coverBucket;

    private final HttpClient httpClient = HttpClient.newHttpClient();

    public String uploadImage(
            Long userId,
            byte[] imageBytes,
            String contentType,
            String bucketType,
            String extension) throws IOException, InterruptedException {

        String bucket = "profile".equals(bucketType)
                ? profileBucket : coverBucket;

        String filePath = userId + "/" + java.util.UUID.randomUUID()
                + "." + extension;

        String encodedPath = java.util.Arrays.stream(filePath.split("/"))
                .map(part -> URLEncoder.encode(
                        part, StandardCharsets.UTF_8).replace("+", "%20"))
                .collect(java.util.stream.Collectors.joining("/"));

        String baseUrl = supabaseUrl.replaceAll("/+$", "");

        String uploadUrl = baseUrl + "/storage/v1/object/"
                + bucket + "/" + encodedPath;

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(uploadUrl))
                .header("apikey", serviceKey)
                .header("Authorization", "Bearer " + serviceKey)
                .header("Content-Type", contentType)
                .header("x-upsert", "false")
                .POST(HttpRequest.BodyPublishers.ofByteArray(imageBytes))
                .build();

        HttpResponse<String> response = httpClient.send(
                request, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new IOException(
                    "Supabase image upload failed with HTTP "
                    + response.statusCode());
        }

        return baseUrl + "/storage/v1/object/public/"
                + bucket + "/" + encodedPath;
    }
}
