package com.digitallibrary.bookmark;

import java.time.Instant;

import com.digitallibrary.resource.LibraryResource;
import com.digitallibrary.user.User;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "bookmarks", uniqueConstraints = @UniqueConstraint(columnNames = { "user_id", "resource_id" }))
public class Bookmark {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id")
	private User user;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "resource_id")
	private LibraryResource resource;

	@Column(nullable = false, updatable = false)
	private Instant createdAt = Instant.now();

	protected Bookmark() {
	}

	public Bookmark(User user, LibraryResource resource) {
		this.user = user;
		this.resource = resource;
	}

	public Long getId() { return id; }
	public User getUser() { return user; }
	public LibraryResource getResource() { return resource; }
	public Instant getCreatedAt() { return createdAt; }
}
