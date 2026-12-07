package com.digitallibrary.feedback;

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

@Entity
@Table(name = "feedback")
public class Feedback {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id")
	private User user;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "resource_id")
	private LibraryResource resource;

	@Column(nullable = false)
	private int rating;

	@Column(length = 1000)
	private String comment;

	@Column(nullable = false)
	private boolean hidden;

	@Column(nullable = false, updatable = false)
	private Instant createdAt = Instant.now();

	protected Feedback() {
	}

	public Feedback(User user, LibraryResource resource, int rating, String comment) {
		this.user = user;
		this.resource = resource;
		this.rating = rating;
		this.comment = comment;
	}

	public Long getId() { return id; }
	public User getUser() { return user; }
	public LibraryResource getResource() { return resource; }
	public int getRating() { return rating; }
	public String getComment() { return comment; }
	public boolean isHidden() { return hidden; }
	public void setHidden(boolean hidden) { this.hidden = hidden; }
	public Instant getCreatedAt() { return createdAt; }
}
