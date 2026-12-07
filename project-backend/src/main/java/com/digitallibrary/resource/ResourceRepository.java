package com.digitallibrary.resource;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ResourceRepository extends JpaRepository<LibraryResource, Long>, JpaSpecificationExecutor<LibraryResource> {

	long countByStatus(ResourceStatus status);

	List<LibraryResource> findByUploadedByIdOrderByCreatedAtDesc(Long userId);

	@Query("select distinct r.subject from LibraryResource r where r.status = :status and r.subject is not null order by r.subject")
	List<String> findDistinctSubjects(@Param("status") ResourceStatus status);

	@Query("select coalesce(sum(r.downloadCount), 0) from LibraryResource r")
	long sumDownloads();

	@Modifying
	@Query("update LibraryResource r set r.uploadedBy = null where r.uploadedBy.id = :userId")
	void detachUploader(@Param("userId") Long userId);
}
