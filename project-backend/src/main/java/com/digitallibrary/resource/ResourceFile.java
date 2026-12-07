package com.digitallibrary.resource;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * Binary content of an uploaded resource, stored separately so that listing
 * resources never loads file bytes.
 */
@Entity
@Table(name = "resource_files")
public class ResourceFile {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 100_000_000)
	private byte[] data;

	protected ResourceFile() {
	}

	public ResourceFile(byte[] data) {
		this.data = data;
	}

	public Long getId() { return id; }
	public byte[] getData() { return data; }
}
