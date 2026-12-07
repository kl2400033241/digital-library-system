package com.digitallibrary.feedback;

import java.util.Collection;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface FeedbackRepository extends JpaRepository<Feedback, Long> {

	@EntityGraph(attributePaths = { "user", "resource" })
	List<Feedback> findByResourceIdOrderByCreatedAtDesc(Long resourceId);

	@EntityGraph(attributePaths = { "user", "resource" })
	List<Feedback> findByResourceIdAndHiddenFalseOrderByCreatedAtDesc(Long resourceId);

	@EntityGraph(attributePaths = { "user", "resource" })
	Page<Feedback> findAllByOrderByCreatedAtDesc(Pageable pageable);

	/** Returns rows of [resourceId, averageRating, count] for visible feedback. */
	@Query("select f.resource.id, avg(f.rating), count(f) from Feedback f "
			+ "where f.hidden = false and f.resource.id in :resourceIds group by f.resource.id")
	List<Object[]> ratingSummary(@Param("resourceIds") Collection<Long> resourceIds);

	void deleteByResourceId(Long resourceId);

	void deleteByUserId(Long userId);
}
