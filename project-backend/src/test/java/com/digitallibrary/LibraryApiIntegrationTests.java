package com.digitallibrary;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import com.jayway.jsonpath.JsonPath;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class LibraryApiIntegrationTests {

	// Generated per run so no credentials are stored in the repository.
	private static final String ADMIN_EMAIL = "admin.test@gmail.com";
	private static final String ADMIN_PASSWORD = UUID.randomUUID().toString();
	private static final String USER_EMAIL = "user.test@gmail.com";
	private static final String USER_PASSWORD = UUID.randomUUID().toString();

	@DynamicPropertySource
	static void seedAccounts(DynamicPropertyRegistry registry) {
		registry.add("app.seed.admin-email", () -> ADMIN_EMAIL);
		registry.add("app.seed.admin-password", () -> ADMIN_PASSWORD);
		registry.add("app.seed.user-email", () -> USER_EMAIL);
		registry.add("app.seed.user-password", () -> USER_PASSWORD);
	}

	@Autowired
	private MockMvc mvc;

	@Test
	void healthEndpointsArePublic() throws Exception {
		mvc.perform(get("/api/health"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.status").value("UP"))
			.andExpect(jsonPath("$.database").value("UP"));
		mvc.perform(get("/actuator/health")).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("UP"));
	}

	@Test
	void protectedEndpointsRequireToken() throws Exception {
		mvc.perform(get("/api/resources")).andExpect(status().isUnauthorized());
		mvc.perform(get("/api/admin/stats")).andExpect(status().isUnauthorized());
	}

	@Test
	void seededAccountsCanLogInWithCorrectRoles() throws Exception {
		mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
			.content(json(ADMIN_EMAIL, ADMIN_PASSWORD)))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.user.role").value("ROLE_ADMIN"));
		mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
			.content(json(USER_EMAIL, USER_PASSWORD)))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.user.role").value("ROLE_USER"));
		mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
			.content(json(USER_EMAIL, "wrong-password")))
			.andExpect(status().isUnauthorized());
	}

	@Test
	void registrationCreatesRegularUser() throws Exception {
		String email = "reader." + UUID.randomUUID().toString().substring(0, 8) + "@gmail.com";
		String body = "{\"fullName\":\"New Reader\",\"email\":\"" + email + "\",\"password\":\""
				+ UUID.randomUUID() + "\"}";
		mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.token").isNotEmpty())
			.andExpect(jsonPath("$.user.role").value("ROLE_USER"));
		mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
			.andExpect(status().isConflict());
	}

	@Test
	void regularUserCannotUseAdminEndpoints() throws Exception {
		String userToken = login(USER_EMAIL, USER_PASSWORD);
		mvc.perform(get("/api/admin/stats").header(HttpHeaders.AUTHORIZATION, bearer(userToken)))
			.andExpect(status().isForbidden());
		mvc.perform(delete("/api/resources/1").header(HttpHeaders.AUTHORIZATION, bearer(userToken)))
			.andExpect(status().isForbidden());
		String adminToken = login(ADMIN_EMAIL, ADMIN_PASSWORD);
		mvc.perform(get("/api/admin/stats").header(HttpHeaders.AUTHORIZATION, bearer(adminToken)))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.totalUsers").isNumber());
	}

	@Test
	void submissionApprovalDownloadBookmarkAndFeedbackFlow() throws Exception {
		String userToken = login(USER_EMAIL, USER_PASSWORD);
		String adminToken = login(ADMIN_EMAIL, ADMIN_PASSWORD);
		byte[] content = "Chapter 1: Graphs".getBytes(StandardCharsets.UTF_8);

		String created = mvc
			.perform(multipart("/api/resources")
				.file(new MockMultipartFile("file", "graphs.txt", "text/plain", content))
				.param("title", "Graph Theory Notes")
				.param("type", "LECTURE_NOTES")
				.param("subject", "Discrete Math")
				.header(HttpHeaders.AUTHORIZATION, bearer(userToken)))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.status").value("PENDING"))
			.andReturn()
			.getResponse()
			.getContentAsString();
		long id = ((Number) JsonPath.read(created, "$.id")).longValue();

		// Pending items are hidden from the user catalogue but visible to admins.
		mvc.perform(get("/api/resources").param("q", "Graph Theory").header(HttpHeaders.AUTHORIZATION, bearer(userToken)))
			.andExpect(jsonPath("$.content[*].id", not(hasItem((int) id))));
		mvc.perform(get("/api/resources").param("status", "PENDING")
			.header(HttpHeaders.AUTHORIZATION, bearer(adminToken)))
			.andExpect(jsonPath("$.content[*].id", hasItem((int) id)));

		mvc.perform(patch("/api/resources/" + id + "/status").contentType(MediaType.APPLICATION_JSON)
			.content("{\"status\":\"APPROVED\"}")
			.header(HttpHeaders.AUTHORIZATION, bearer(adminToken)))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.status").value("APPROVED"));

		mvc.perform(get("/api/resources").param("type", "LECTURE_NOTES").param("subject", "discrete math")
			.header(HttpHeaders.AUTHORIZATION, bearer(userToken)))
			.andExpect(jsonPath("$.content[*].id", hasItem((int) id)));

		byte[] downloaded = mvc
			.perform(get("/api/resources/" + id + "/download").header(HttpHeaders.AUTHORIZATION, bearer(userToken)))
			.andExpect(status().isOk())
			.andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION,
					org.hamcrest.Matchers.containsString("graphs.txt")))
			.andReturn()
			.getResponse()
			.getContentAsByteArray();
		assertThat(downloaded).isEqualTo(content);

		mvc.perform(post("/api/bookmarks/" + id).header(HttpHeaders.AUTHORIZATION, bearer(userToken)))
			.andExpect(status().isCreated());
		mvc.perform(get("/api/bookmarks").header(HttpHeaders.AUTHORIZATION, bearer(userToken)))
			.andExpect(jsonPath("$[*].resourceId", hasItem((int) id)));

		String fb = mvc
			.perform(post("/api/resources/" + id + "/feedback").contentType(MediaType.APPLICATION_JSON)
				.content("{\"rating\":5,\"comment\":\"Very helpful\"}")
				.header(HttpHeaders.AUTHORIZATION, bearer(userToken)))
			.andExpect(status().isCreated())
			.andReturn()
			.getResponse()
			.getContentAsString();
		long feedbackId = ((Number) JsonPath.read(fb, "$.id")).longValue();

		mvc.perform(get("/api/resources/" + id).header(HttpHeaders.AUTHORIZATION, bearer(userToken)))
			.andExpect(jsonPath("$.bookmarked").value(true))
			.andExpect(jsonPath("$.averageRating").value(5.0))
			.andExpect(jsonPath("$.downloadCount").value(1));

		mvc.perform(patch("/api/admin/feedback/" + feedbackId).contentType(MediaType.APPLICATION_JSON)
			.content("{\"hidden\":true}")
			.header(HttpHeaders.AUTHORIZATION, bearer(adminToken)))
			.andExpect(status().isOk());
		mvc.perform(get("/api/resources/" + id + "/feedback").header(HttpHeaders.AUTHORIZATION, bearer(userToken)))
			.andExpect(jsonPath("$[*].id", not(hasItem((int) feedbackId))));

		mvc.perform(delete("/api/resources/" + id).header(HttpHeaders.AUTHORIZATION, bearer(adminToken)))
			.andExpect(status().isNoContent());
		mvc.perform(get("/api/resources/" + id).header(HttpHeaders.AUTHORIZATION, bearer(userToken)))
			.andExpect(status().isNotFound());
	}

	@Test
	void rejectsUnsupportedFileTypes() throws Exception {
		String userToken = login(USER_EMAIL, USER_PASSWORD);
		mvc.perform(multipart("/api/resources")
			.file(new MockMultipartFile("file", "script.exe", "application/octet-stream", new byte[] { 1, 2 }))
			.param("title", "Bad")
			.param("type", "OTHER")
			.header(HttpHeaders.AUTHORIZATION, bearer(userToken)))
			.andExpect(status().isBadRequest());
	}

	@Test
	void disabledAccountLosesAccessImmediately() throws Exception {
		String email = "temp." + UUID.randomUUID().toString().substring(0, 8) + "@gmail.com";
		String password = UUID.randomUUID().toString();
		String registered = mvc
			.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
				.content("{\"fullName\":\"Temp\",\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
			.andReturn()
			.getResponse()
			.getContentAsString();
		String token = JsonPath.read(registered, "$.token");
		long userId = ((Number) JsonPath.read(registered, "$.user.id")).longValue();

		String adminToken = login(ADMIN_EMAIL, ADMIN_PASSWORD);
		mvc.perform(patch("/api/admin/users/" + userId).contentType(MediaType.APPLICATION_JSON)
			.content("{\"enabled\":false}")
			.header(HttpHeaders.AUTHORIZATION, bearer(adminToken)))
			.andExpect(status().isOk());

		mvc.perform(get("/api/auth/me").header(HttpHeaders.AUTHORIZATION, bearer(token)))
			.andExpect(status().isUnauthorized());
		mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(json(email, password)))
			.andExpect(status().isUnauthorized());
	}

	@Test
	void corsAllowsConfiguredOrigin() throws Exception {
		mvc.perform(options("/api/auth/login").header(HttpHeaders.ORIGIN, "http://localhost:5173")
			.header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
			.andExpect(status().isOk())
			.andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:5173"));
		mvc.perform(options("/api/auth/login").header(HttpHeaders.ORIGIN, "http://evil.example")
			.header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
			.andExpect(status().isForbidden());
	}

	private String login(String email, String password) throws Exception {
		String body = mvc
			.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(json(email, password)))
			.andExpect(status().isOk())
			.andReturn()
			.getResponse()
			.getContentAsString();
		return JsonPath.read(body, "$.token");
	}

	private static String json(String email, String password) {
		return "{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}";
	}

	private static String bearer(String token) {
		return "Bearer " + token;
	}
}
