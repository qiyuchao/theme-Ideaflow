package com.transfernotice.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "universities")
public class University {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true)
    private String name;
    
    @Column(nullable = false)
    private String type;
    
    @Column(nullable = false)
    private String graduateSchoolUrl;
    
    private boolean active = true;

    public University() {}

    public University(String name, String type, String graduateSchoolUrl) {
        this.name = name;
        this.type = type;
        this.graduateSchoolUrl = graduateSchoolUrl;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    
    public String getGraduateSchoolUrl() { return graduateSchoolUrl; }
    public void setGraduateSchoolUrl(String graduateSchoolUrl) { this.graduateSchoolUrl = graduateSchoolUrl; }
    
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
