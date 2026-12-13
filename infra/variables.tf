variable "subscription_id" {
  description = "Azure subscription ID"
  type        = string
  sensitive   = true
}

variable "location" {
  description = "Azure region"
  type        = string
  default     = "uksouth"
}

variable "my_ip" {
  description = "Meri public IP, SSH ke liye"
  type        = string

  validation {
    condition     = can(cidrhost("${var.my_ip}/32", 0))
    error_message = "my_ip ek valid IPv4 address hona chahiye, jaise 81.2.3.4."
  }
}

variable "vm_size" {
  description = "VM ka size"
  type        = string
  default     = "Standard_B2s"
}