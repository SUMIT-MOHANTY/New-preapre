"""Comprehensive CRUD tests for Card API endpoints."""
import pytest


class TestCreateCard:
    """Test suite for POST /api/cards endpoint."""
    
    def test_create_card_returns_201(self, client, sample_card_data):
        """Test that creating a card returns 201 status code."""
        response = client.post("/api/cards", json=sample_card_data)
        assert response.status_code == 201
    
    def test_create_card_creates_record(self, client, sample_card_data):
        """Test that creating a card returns the created card data."""
        response = client.post("/api/cards", json=sample_card_data)
        data = response.json()
        
        assert data["title"] == sample_card_data["title"]
        assert data["description"] == sample_card_data["description"]
        assert data["status"] == sample_card_data["status"]
        assert data["priority"] == sample_card_data["priority"]
        assert "id" in data
        assert "created_at" in data
    
    def test_create_card_validates_required_title(self, client):
        """Test that creating a card without title returns 422."""
        response = client.post("/api/cards", json={
            "description": "Test description",
            "status": "todo",
            "priority": "medium"
        })
        assert response.status_code == 422
    
    def test_create_card_validates_empty_title(self, client):
        """Test that creating a card with empty title returns 422."""
        response = client.post("/api/cards", json={
            "title": "",
            "description": "Test description",
            "status": "todo",
            "priority": "medium"
        })
        assert response.status_code == 422
    
    def test_create_card_validates_enum_status(self, client):
        """Test that creating a card with invalid status returns 422."""
        response = client.post("/api/cards", json={
            "title": "Test Card",
            "description": "Test description",
            "status": "invalid_status",
            "priority": "medium"
        })
        assert response.status_code == 422
    
    def test_create_card_validates_enum_priority(self, client):
        """Test that creating a card with invalid priority returns 422."""
        response = client.post("/api/cards", json={
            "title": "Test Card",
            "description": "Test description",
            "status": "todo",
            "priority": "critical"
        })
        assert response.status_code == 422
    
    def test_create_card_default_values(self, client):
        """Test that creating a card with minimal data uses defaults."""
        response = client.post("/api/cards", json={
            "title": "Minimal Card"
        })
        assert response.status_code == 201
        data = response.json()
        assert data["title"] == "Minimal Card"
        assert data["status"] == "todo"
        assert data["priority"] == "medium"


class TestGetCards:
    """Test suite for GET /api/cards endpoint."""
    
    def test_get_cards_returns_list(self, client):
        """Test that GET /api/cards returns a list."""
        response = client.get("/api/cards")
        assert response.status_code == 200
        assert isinstance(response.json(), list)
    
    def test_get_cards_with_created_card(self, client, create_card):
        """Test that GET /api/cards returns list with created card."""
        card = create_card("Test Card", "Test description", "todo", "high")
        
        response = client.get("/api/cards")
        data = response.json()
        
        assert response.status_code == 200
        assert len(data) >= 1
        card_titles = [c["title"] for c in data]
        assert "Test Card" in card_titles


class TestGetCardsFilterStatus:
    """Test suite for GET /api/cards with status filter."""
    
    def test_filter_status_returns_only_matching_status(self, client):
        """Test that filtering by status returns only matching cards."""
        # Create cards with different statuses
        client.post("/api/cards", json={
            "title": "Todo Card",
            "status": "todo"
        })
        client.post("/api/cards", json={
            "title": "Done Card",
            "status": "done"
        })
        
        response = client.get("/api/cards?status=done")
        data = response.json()
        
        assert response.status_code == 200
        assert len(data) == 1
        assert data[0]["title"] == "Done Card"
        assert data[0]["status"] == "done"
    
    def test_filter_status_todo(self, client):
        """Test filtering by status=todo."""
        client.post("/api/cards", json={"title": "Todo Task", "status": "todo"})
        client.post("/api/cards", json={"title": "Another Task", "status": "done"})
        
        response = client.get("/api/cards?status=todo")
        data = response.json()
        
        assert response.status_code == 200
        for card in data:
            assert card["status"] == "todo"
    
    def test_filter_status_in_progress(self, client):
        """Test filtering by status=in_progress."""
        client.post("/api/cards", json={"title": "In Progress Task", "status": "in_progress"})
        
        response = client.get("/api/cards?status=in_progress")
        data = response.json()
        
        assert response.status_code == 200
        for card in data:
            assert card["status"] == "in_progress"


class TestGetCardsFilterPriority:
    """Test suite for GET /api/cards with priority filter."""
    
    def test_filter_priority_high(self, client):
        """Test filtering by priority=high."""
        client.post("/api/cards", json={"title": "High Priority", "priority": "high"})
        client.post("/api/cards", json={"title": "Low Priority", "priority": "low"})
        
        response = client.get("/api/cards?priority=high")
        data = response.json()
        
        assert response.status_code == 200
        for card in data:
            assert card["priority"] == "high"
    
    def test_filter_priority_low(self, client):
        """Test filtering by priority=low."""
        client.post("/api/cards", json={"title": "Low Priority", "priority": "low"})
        
        response = client.get("/api/cards?priority=low")
        data = response.json()
        
        assert response.status_code == 200
        for card in data:
            assert card["priority"] == "low"


class TestGetCardsFilterCombined:
    """Test suite for GET /api/cards with combined filters."""
    
    def test_filter_status_and_priority(self, client):
        """Test filtering by both status and priority."""
        client.post("/api/cards", json={
            "title": "Todo High",
            "status": "todo",
            "priority": "high"
        })
        client.post("/api/cards", json={
            "title": "Todo Low",
            "status": "todo",
            "priority": "low"
        })
        client.post("/api/cards", json={
            "title": "Done High",
            "status": "done",
            "priority": "high"
        })
        
        response = client.get("/api/cards?status=todo&priority=high")
        data = response.json()
        
        assert response.status_code == 200
        for card in data:
            assert card["status"] == "todo"
            assert card["priority"] == "high"


class TestGetCardById:
    """Test suite for GET /api/cards/{card_id} endpoint."""
    
    def test_get_card_by_id(self, client):
        """Test retrieving a single card by ID."""
        # Create a card
        create_response = client.post("/api/cards", json={
            "title": "Get Me Card",
            "description": "A card to retrieve",
            "status": "todo",
            "priority": "medium"
        })
        card_id = create_response.json()["id"]
        
        response = client.get(f"/api/cards/{card_id}")
        data = response.json()
        
        assert response.status_code == 200
        assert data["id"] == card_id
        assert data["title"] == "Get Me Card"
    
    def test_get_card_invalid_id(self, client):
        """Test that getting a card with invalid ID returns 404."""
        response = client.get("/api/cards/99999")
        assert response.status_code == 404


class TestUpdateCard:
    """Test suite for PATCH /api/cards/{card_id} endpoint."""
    
    def test_update_card_partial_update(self, client):
        """Test that partial update returns modified data."""
        # Create a card
        create_response = client.post("/api/cards", json={
            "title": "Original Title",
            "description": "Original description",
            "status": "todo",
            "priority": "medium"
        })
        card_id = create_response.json()["id"]
        
        # Partial update - only title
        response = client.patch(f"/api/cards/{card_id}", json={
            "title": "Updated Title"
        })
        data = response.json()
        
        assert response.status_code == 200
        assert data["title"] == "Updated Title"
        assert data["description"] == "Original description"
        assert data["status"] == "todo"
    
    def test_update_card_status(self, client):
        """Test updating card status."""
        # Create a card
        create_response = client.post("/api/cards", json={
            "title": "Status Test",
            "status": "todo"
        })
        card_id = create_response.json()["id"]
        
        # Update status
        response = client.patch(f"/api/cards/{card_id}", json={
            "status": "in_progress"
        })
        data = response.json()
        
        assert response.status_code == 200
        assert data["status"] == "in_progress"
    
    def test_update_card_priority(self, client):
        """Test updating card priority."""
        # Create a card
        create_response = client.post("/api/cards", json={
            "title": "Priority Test",
            "priority": "low"
        })
        card_id = create_response.json()["id"]
        
        # Update priority
        response = client.patch(f"/api/cards/{card_id}", json={
            "priority": "high"
        })
        data = response.json()
        
        assert response.status_code == 200
        assert data["priority"] == "high"
    
    def test_update_card_invalid_status(self, client):
        """Test that updating with invalid status returns 422."""
        # Create a card
        create_response = client.post("/api/cards", json={
            "title": "Status Test",
            "status": "todo"
        })
        card_id = create_response.json()["id"]
        
        # Try to update with invalid status
        response = client.patch(f"/api/cards/{card_id}", json={
            "status": "invalid_status"
        })
        assert response.status_code == 422
    
    def test_update_card_invalid_id(self, client):
        """Test that updating a non-existent card returns 404."""
        response = client.patch("/api/cards/99999", json={
            "title": "Updated Title"
        })
        assert response.status_code == 404


class TestDeleteCard:
    """Test suite for DELETE /api/cards/{card_id} endpoint."""
    
    def test_delete_card_removes_record(self, client):
        """Test that delete removes record and returns success."""
        # Create a card
        create_response = client.post("/api/cards", json={
            "title": "Card to Delete",
            "description": "Will be deleted",
            "status": "todo",
            "priority": "medium"
        })
        card_id = create_response.json()["id"]
        
        # Verify card exists
        get_response = client.get(f"/api/cards/{card_id}")
        assert get_response.status_code == 200
        
        # Delete the card
        delete_response = client.delete(f"/api/cards/{card_id}")
        assert delete_response.status_code == 204
        
        # Verify card no longer exists
        get_after_delete = client.get(f"/api/cards/{card_id}")
        assert get_after_delete.status_code == 404
    
    def test_delete_card_invalid_id(self, client):
        """Test that deleting a non-existent card returns 404."""
        response = client.delete("/api/cards/99999")
        assert response.status_code == 404


class TestEdgeCases:
    """Test suite for edge cases and boundary conditions."""
    
    def test_create_card_with_max_length_title(self, client):
        """Test creating a card with title at max length."""
        long_title = "A" * 255
        response = client.post("/api/cards", json={
            "title": long_title,
            "description": "Test"
        })
        assert response.status_code == 201
        assert response.json()["title"] == long_title
    
    def test_create_card_title_exceeds_max_length(self, client):
        """Test that title exceeding max length returns 422."""
        too_long_title = "A" * 256
        response = client.post("/api/cards", json={
            "title": too_long_title
        })
        assert response.status_code == 422
    
    def test_create_card_with_empty_description(self, client):
        """Test creating a card with empty description."""
        response = client.post("/api/cards", json={
            "title": "Card with empty description",
            "description": ""
        })
        assert response.status_code == 201
        data = response.json()
        assert data["title"] == "Card with empty description"
