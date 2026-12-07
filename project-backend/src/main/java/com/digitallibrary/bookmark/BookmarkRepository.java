package com.digitallibrary.bookmark;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BookmarkRepository extends JpaRepository<Bookmark, Long> {

	List<Bookmark> findByUserIdOrderByCreatedAtDesc(Long userId);

	Optional<Bookmark> findByUserIdAndResourceId(Long userId, Long resourceId);

	boolean existsByUserIdAndResourceId(Long userId, Long resourceId);

	@Query("select b.resource.id from Bookmark b where b.user.id = :userId and b.resource.id in :resourceIds")
	List<Long> findBookmarkedIds(@Param("userId") Long userId, @Param("resourceIds") Collection<Long> resourceIds);

	void deleteByResourceId(Long resourceId);

	void deleteByUserId(Long userId);
}
