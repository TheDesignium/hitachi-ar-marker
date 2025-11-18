// UI Overlay Manager
class _UIOverlay {
  constructor() {
    this.trackingStatusEl = document.getElementById('tracking-status')
    this.targetNameEl = document.getElementById('target-name')
    this.targetDistanceEl = document.getElementById('target-distance')
    this.targetStabilityEl = document.getElementById('target-stability')
    this.overlayEl = document.getElementById('ar-overlay')
  }

  // Update tracking status
  updateStatus(status) {
    if (this.trackingStatusEl) {
      this.trackingStatusEl.textContent = status || '-'
      
      // Color code the status
      if (status === 'Tracking') {
        this.trackingStatusEl.style.color = '#81c784' // Green
      } else if (status === 'Lost') {
        this.trackingStatusEl.style.color = '#ef5350' // Red
      } else {
        this.trackingStatusEl.style.color = '#ffb74d' // Orange
      }
    }
    
    // Show overlay when status is updated
    if (this.overlayEl) {
      this.overlayEl.classList.remove('hidden')
    }
  }

  // Update the overlay with target information
  update(targetName, distance, stability, status = 'Tracking') {
    // Update status
    this.updateStatus(status)
    
    if (this.targetNameEl) {
      this.targetNameEl.textContent = targetName || '-'
    }
    
    if (this.targetDistanceEl) {
      if (distance !== null && distance !== undefined) {
        // Format distance in meters with 2 decimal places
        this.targetDistanceEl.textContent = `${distance.toFixed(2)} m`
      } else {
        this.targetDistanceEl.textContent = '-'
      }
    }
    
    if (this.targetStabilityEl) {
      if (stability !== null && stability !== undefined) {
        // Format stability as percentage
        const percentage = Math.round(stability * 100)
        this.targetStabilityEl.textContent = `${percentage}%`
        
        // Update color based on stability
        if (percentage >= 80) {
          this.targetStabilityEl.style.color = '#81c784' // Green - excellent
        } else if (percentage >= 60) {
          this.targetStabilityEl.style.color = '#ffb74d' // Orange - good
        } else if (percentage >= 40) {
          this.targetStabilityEl.style.color = '#ffa726' // Orange-red - fair
        } else {
          this.targetStabilityEl.style.color = '#ef5350' // Red - poor
        }
      } else {
        this.targetStabilityEl.textContent = '-'
        this.targetStabilityEl.style.color = '#ffb74d'
      }
    }
    
    // Always show overlay (don't hide it)
    if (this.overlayEl) {
      this.overlayEl.classList.remove('hidden')
    }
  }

  // Update overlay when tracking is lost (but keep it visible)
  updateLost(targetName) {
    this.updateStatus('Lost')
    
    if (this.targetNameEl) {
      this.targetNameEl.textContent = targetName || '-'
    }
    
    // Clear distance and stability when lost
    if (this.targetDistanceEl) {
      this.targetDistanceEl.textContent = '-'
    }
    
    if (this.targetStabilityEl) {
      this.targetStabilityEl.textContent = '-'
      this.targetStabilityEl.style.color = '#ffb74d'
    }
    
    // Keep overlay visible
    if (this.overlayEl) {
      this.overlayEl.classList.remove('hidden')
    }
  }
}

const UIOverlay = new _UIOverlay()
export default UIOverlay

