package com.digitallibrary.resource;

import java.time.Instant;

import com.digitallibrary.user.User;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name = "resources")
public class LibraryResource {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 200)
	private String title;

	@Column(length = 160)
	private String author;

	@Column(length = 2000)
	private String description;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 30)
	private ResourceType type;

	@Column(length = 100)
	private String subject;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private ResourceStatus status = ResourceStatus.PENDING;

	@Column(nullable = false, length = 255)
	private String fileName;

	@Column(length = 150)
	private String contentType;

	private long fileSize;

	private long downloadCount;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "uploaded_by_id")
	private User uploadedBy;

	@OneToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL, orphanRemoval = true, optional = false)
	@JoinColumn(name = "file_id", nullable = false)
	private ResourceFile file;

	@Column(nullable = false, updatable = false)
	private Instant createdAt = Instant.now();

	@Column(nullable = false)
	private Instant updatedAt = Instant.now();

	protected LibraryResource() {
	}

	public LibraryResource(String title, String author, String description, ResourceType type, String subject,
			String fileName, String contentType, byte[] data, User uploadedBy) {
		this.title = title;
		this.author = author;
		this.description = description;
		this.type = type;
		this.subject = subject;
		this.fileName = fileName;
		this.contentType = contentType;
		this.fileSize = data.length;
		this.file = new ResourceFile(data);
		this.uploadedBy = uploadedBy;
	}

	@PreUpdate
	void touch() {
		this.updatedAt = Instant.now();
	}

	public void incrementDownloads() {
		this.downloadCount++;
	}

	public Long getId() { return id; }
	public String getTitle() { return title; }
	public void setTitle(String title) { this.title = title; }
	public String getAuthor() { return author; }
	public void setAuthor(String author) { this.author = author; }
	public String getDescription() { return description; }
	public void setDescription(String description) { this.description = description; }
	public ResourceType getType() { return type; }
	public void setType(ResourceType type) { this.type = type; }
	public String getSubject() { return subject; }
	public void setSubject(String subject) { this.subject = subject; }
	public ResourceStatus getStatus() { return status; }
	public void setStatus(ResourceStatus status) { this.status = status; }
	public String getFileName() { return fileName; }
	public String getContentType() { return contentType; }
	public long getFileSize() { return fileSize; }
	public long getDownloadCount() { return downloadCount; }
	public User getUploadedBy() { return uploadedBy; }
	public void setUploadedBy(User uploadedBy) { this.uploadedBy = uploadedBy; }
	public ResourceFile getFile() { return file; }
	public Instant getCreatedAt() { return createdAt; }
	public Instant getUpdatedAt() { return updatedAt; }
}
