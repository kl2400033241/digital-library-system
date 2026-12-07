package com.digitallibrary.config;

import java.nio.charset.StandardCharsets;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.digitallibrary.resource.LibraryResource;
import com.digitallibrary.resource.ResourceRepository;
import com.digitallibrary.resource.ResourceStatus;
import com.digitallibrary.resource.ResourceType;
import com.digitallibrary.user.Role;
import com.digitallibrary.user.User;
import com.digitallibrary.user.UserRepository;

/**
 * Creates the default admin and user accounts from environment variables
 * (ADMIN_EMAIL / ADMIN_PASSWORD, USER_EMAIL / USER_PASSWORD). Nothing is created
 * when a password variable is empty, and existing accounts are never modified.
 */
@Component
public class DataSeeder implements ApplicationRunner {

	private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

	private final AppProperties properties;
	private final UserRepository users;
	private final ResourceRepository resources;
	private final PasswordEncoder passwordEncoder;

	public DataSeeder(AppProperties properties, UserRepository users, ResourceRepository resources,
			PasswordEncoder passwordEncoder) {
		this.properties = properties;
		this.users = users;
		this.resources = resources;
		this.passwordEncoder = passwordEncoder;
	}

	@Override
	@Transactional
	public void run(ApplicationArguments args) {
		AppProperties.Seed seed = properties.seed();
		User admin = ensureAccount("Library Admin", seed.adminEmail(), seed.adminPassword(), Role.ROLE_ADMIN);
		ensureAccount("Library User", seed.userEmail(), seed.userPassword(), Role.ROLE_USER);
		if (seed.sampleResources() && resources.count() == 0) {
			seedSampleResources(admin);
		}
	}

	private User ensureAccount(String name, String email, String password, Role role) {
		if (!StringUtils.hasText(email)) {
			return null;
		}
		var existing = users.findByEmailIgnoreCase(email.trim());
		if (existing.isPresent()) {
			return existing.get();
		}
		if (!StringUtils.hasText(password)) {
			log.info("Skipping default {} account: no password variable configured", role);
			return null;
		}
		User user = users.save(new User(name, email.trim(), passwordEncoder.encode(password), role));
		log.info("Created default {} account {}", role, user.getEmail());
		return user;
	}

	private void seedSampleResources(User owner) {
		sample(owner, "Introduction to Algorithms - Chapter Notes",
				"Summary notes covering sorting, searching and asymptotic analysis.", ResourceType.LECTURE_NOTES,
				"Computer Science");
		sample(owner, "Database Systems Study Guide",
				"Normalization, SQL joins, indexing and transactions in one guide.", ResourceType.STUDY_GUIDE,
				"Databases");
		sample(owner, "Linear Algebra Primer",
				"Vectors, matrices, determinants and eigenvalues with worked examples.", ResourceType.TEXTBOOK,
				"Mathematics");
		sample(owner, "Survey of Web Application Security",
				"Overview of common web vulnerabilities and mitigations.", ResourceType.RESEARCH_PAPER,
				"Information Security");
		log.info("Seeded sample resources");
	}

	private void sample(User owner, String title, String description, ResourceType type, String subject) {
		String body = title + "\n\n" + description + "\n\nSample content for demonstration purposes.\n";
		String fileName = title.toLowerCase().replaceAll("[^a-z0-9]+", "-") + ".txt";
		LibraryResource resource = new LibraryResource(title, "Course Staff", description, type, subject, fileName,
				"text/plain", body.getBytes(StandardCharsets.UTF_8), owner);
		resource.setStatus(ResourceStatus.APPROVED);
		resources.save(resource);
	}
}
