package com.dex.insights.model;

public class Tank {

    private String gradeName;
    private int capacityGallons;
    private int levelGallons;
    private int ullageGallons;
    private String lastUpdatedTime;

    public Tank() {}

    public String getGradeName() { return gradeName; }
    public void setGradeName(String gradeName) { this.gradeName = gradeName; }

    public int getCapacityGallons() { return capacityGallons; }
    public void setCapacityGallons(int capacityGallons) { this.capacityGallons = capacityGallons; }

    public int getLevelGallons() { return levelGallons; }
    public void setLevelGallons(int levelGallons) { this.levelGallons = levelGallons; }

    public int getUllageGallons() { return ullageGallons; }
    public void setUllageGallons(int ullageGallons) { this.ullageGallons = ullageGallons; }

    public String getLastUpdatedTime() { return lastUpdatedTime; }
    public void setLastUpdatedTime(String lastUpdatedTime) { this.lastUpdatedTime = lastUpdatedTime; }

    public double getLevelPercent() {
        if (capacityGallons == 0) return 0.0;
        return (double) levelGallons / capacityGallons * 100.0;
    }
}
