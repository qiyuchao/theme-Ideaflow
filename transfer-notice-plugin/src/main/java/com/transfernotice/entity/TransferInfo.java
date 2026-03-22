package com.transfernotice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "transfer_info")
public class TransferInfo {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String university;
    
    @Column(nullable = false)
    private String universityType;
    
    @Column(nullable = false)
    private String major;
    
    @Column(nullable = false)
    private Integer enrollment;
    
    @Column(nullable = false)
    private Integer admitted;
    
    @Column(nullable = false)
    private Integer difference;
    
    private String priority;
    
    private String sourceUrl;
    
    private LocalDateTime publishTime;
    
    @Column(nullable = false)
    private LocalDateTime catchTime;
    
    @Column(uniqueKey = "uk_university_major_time")
    private String uniqueKey;

    public TransferInfo() {}

    public TransferInfo(String university, String universityType, String major,
                       Integer enrollment, Integer admitted, String sourceUrl) {
        this.university = university;
        this.universityType = universityType;
        this.major = major;
        this.enrollment = enrollment;
        this.admitted = admitted;
        this.difference = enrollment - admitted;
        this.sourceUrl = sourceUrl;
        this.catchTime = LocalDateTime.now();
        this.uniqueKey = university + "_" + major + "_" + publishTime;
        this.priority = calculatePriority();
    }

    private String calculatePriority() {
        if (difference > 20) return "high";
        if (difference > 5) return "medium";
        return "low";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getUniversity() { return university; }
    public void setUniversity(String university) { this.university = university; }
    
    public String getUniversityType() { return universityType; }
    public void setUniversityType(String universityType) { this.universityType = universityType; }
    
    public String getMajor() { return major; }
    public void setMajor(String major) { this.major = major; }
    
    public Integer getEnrollment() { return enrollment; }
    public void setEnrollment(Integer enrollment) { this.enrollment = enrollment; }
    
    public Integer getAdmitted() { return admitted; }
    public void setAdmitted(Integer admitted) { this.admitted = admitted; }
    
    public Integer getDifference() { return difference; }
    public void setDifference(Integer difference) { this.difference = difference; }
    
    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
    
    public String getSourceUrl() { return sourceUrl; }
    public void setSourceUrl(String sourceUrl) { this.sourceUrl = sourceUrl; }
    
    public LocalDateTime getPublishTime() { return publishTime; }
    public void setPublishTime(LocalDateTime publishTime) { this.publishTime = publishTime; }
    
    public LocalDateTime getCatchTime() { return catchTime; }
    public void setCatchTime(LocalDateTime catchTime) { this.catchTime = catchTime; }
    
    public String getUniqueKey() { return uniqueKey; }
    public void setUniqueKey(String uniqueKey) { this.uniqueKey = uniqueKey; }
}
