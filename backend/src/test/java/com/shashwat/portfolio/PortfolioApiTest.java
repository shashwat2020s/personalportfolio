package com.shashwat.portfolio;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PortfolioApiTest {

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    private String login() throws Exception {
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"test-password\"}"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return "Bearer " + json.readTree(body).get("token").asText();
    }

    @Test
    void seededContentIsPublic() throws Exception {
        mvc.perform(get("/api/profile")).andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Shashwat Shukla"));
        mvc.perform(get("/api/sections")).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(6)))
                .andExpect(jsonPath("$[*].slug", hasItems("experience", "skills", "projects")));
    }

    @Test
    void resumeDownloadsAsAttachment() throws Exception {
        mvc.perform(get("/api/resume")).andExpect(status().isOk())
                .andExpect(header().string("Content-Type", "application/pdf"))
                .andExpect(header().string("Content-Disposition", containsString("attachment")))
                .andExpect(result -> org.junit.jupiter.api.Assertions.assertTrue(
                        result.getResponse().getContentAsByteArray().length > 10_000, "seeded PDF should be served"));
    }

    @Test
    void adminEndpointsNeedToken() throws Exception {
        mvc.perform(get("/api/admin/sections")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\":\"admin\",\"password\":\"wrong\"}")).andExpect(status().isUnauthorized());
    }

    @Test
    void adminCanAddSectionWithItemsAndHideIt() throws Exception {
        String token = login();
        String created = mvc.perform(post("/api/admin/sections").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Achievements\",\"type\":\"CARDS\",\"visible\":true,\"showInNav\":true}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.slug").value("achievements"))
                .andReturn().getResponse().getContentAsString();
        long id = json.readTree(created).get("id").asLong();

        mvc.perform(post("/api/admin/sections/" + id + "/items").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"title\":\"Hackathon winner\"}"))
                .andExpect(status().isOk());

        mvc.perform(get("/api/sections")).andExpect(jsonPath("$[?(@.slug=='achievements')].items[0].title").value("Hackathon winner"));

        mvc.perform(put("/api/admin/sections/" + id).header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Achievements\",\"type\":\"CARDS\",\"visible\":false,\"showInNav\":true}"))
                .andExpect(status().isOk());
        mvc.perform(get("/api/sections")).andExpect(jsonPath("$[*].slug", not(hasItem("achievements"))));
    }

    @Test
    void adminCanReplaceResumeAndReadMessages() throws Exception {
        String token = login();
        mvc.perform(post("/api/contact").contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Recruiter\",\"email\":\"r@example.com\",\"message\":\"Hello\"}")).andExpect(status().isOk());
        JsonNode msgs = json.readTree(mvc.perform(get("/api/admin/messages").header("Authorization", token))
                .andReturn().getResponse().getContentAsString());
        org.junit.jupiter.api.Assertions.assertTrue(msgs.size() >= 1);

        byte[] original = mvc.perform(get("/api/resume")).andReturn().getResponse().getContentAsByteArray();
        var file = new MockMultipartFile("file", "new.pdf", "application/pdf", new byte[]{1, 2, 3});
        mvc.perform(multipart("/api/admin/resume").file(file).header("Authorization", token))
                .andExpect(status().isOk()).andExpect(jsonPath("$.fileName").value("new.pdf"));
        mvc.perform(get("/api/resume")).andExpect(content().bytes(new byte[]{1, 2, 3}));

        // put the seeded resume back so test order does not matter
        mvc.perform(multipart("/api/admin/resume")
                .file(new MockMultipartFile("file", "Shashwat_Shukla_Resume.pdf", "application/pdf", original))
                .header("Authorization", token)).andExpect(status().isOk());
    }

    @Test
    void visitsAndDownloadsAreCountedInStats() throws Exception {
        String token = login();
        long before = json.readTree(mvc.perform(get("/api/admin/stats").header("Authorization", token))
                .andReturn().getResponse().getContentAsString()).get("totalVisits").asLong();
        mvc.perform(post("/api/track/visit")).andExpect(status().isNoContent());
        mvc.perform(get("/api/resume")).andExpect(status().isOk());
        mvc.perform(get("/api/admin/stats").header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalVisits").value(before + 1))
                .andExpect(jsonPath("$.totalDownloads", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.days.length()").value(14));
        mvc.perform(get("/api/admin/stats")).andExpect(status().isUnauthorized());
    }

    @Test
    void photoCanBeUploadedServedAndRemoved() throws Exception {
        String token = login();
        mvc.perform(multipart("/api/admin/photo")
                        .file(new MockMultipartFile("file", "x.txt", "text/plain", new byte[]{1}))
                        .header("Authorization", token))
                .andExpect(status().isBadRequest());

        byte[] png = {(byte) 0x89, 'P', 'N', 'G', 1, 2, 3};
        mvc.perform(multipart("/api/admin/photo")
                        .file(new MockMultipartFile("file", "me.png", "image/png", png))
                        .header("Authorization", token))
                .andExpect(status().isOk()).andExpect(jsonPath("$.photoVersion").isNumber());
        mvc.perform(get("/api/photo")).andExpect(status().isOk())
                .andExpect(header().string("Content-Type", "image/png")).andExpect(content().bytes(png));
        mvc.perform(get("/api/profile")).andExpect(jsonPath("$.photoVersion").isNumber());

        mvc.perform(delete("/api/admin/photo").header("Authorization", token)).andExpect(status().isNoContent());
        mvc.perform(get("/api/photo")).andExpect(status().isNotFound());
        mvc.perform(get("/api/profile")).andExpect(jsonPath("$.photoVersion").doesNotExist());
    }

    @Test
    void themeAndTestimonialsSectionAreSaved() throws Exception {
        String token = login();
        JsonNode profile = json.readTree(mvc.perform(get("/api/profile")).andReturn().getResponse().getContentAsString());
        ((com.fasterxml.jackson.databind.node.ObjectNode) profile).put("accentTheme", "sunset");
        mvc.perform(put("/api/admin/profile").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content(profile.toString()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.accentTheme").value("sunset"));

        mvc.perform(post("/api/admin/sections").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Testimonials\",\"type\":\"QUOTES\",\"visible\":true,\"showInNav\":false}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.type").value("QUOTES"));
    }
}
