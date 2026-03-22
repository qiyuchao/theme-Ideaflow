package com.transfernotice.dto;

import java.time.LocalDateTime;

public class TransferInfoDTO {
    private Long id;
    private String university;
    private String universityType;
    private String major;
    private Integer enrollment;
    private Integer admitted;
    private Integer difference;
    private String priority;
    private String sourceUrl;
    private String publishTime;
    private String catchTime;

    public TransferInfoDTO() {}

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

    public String getPublishTime() { return publishTime; }
    public void setPublishTime(String publishTime) { this.publishTime = publishTime; }

    public String getCatchTime() { return catchTime; }
    public void setCatchTime(String catchTime) { this.catchTime = catchTime; }
}
